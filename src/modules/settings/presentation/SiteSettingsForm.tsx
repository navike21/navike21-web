'use client'

import { MediaPicker, type MediaChoice } from '@modules/media/client'
import {
  Alert,
  Button,
  cardClassName,
  type FormState,
  IDLE_FORM_STATE,
  ImageIcon,
  Select,
  SubmitButton,
  Switch,
  TextField,
  toast,
} from '@shared/ui'
import Image from 'next/image'
import { type ReactNode, useActionState, useState } from 'react'

import {
  type DayHours,
  OPENING_DAYS,
  type OpeningDay,
  openingDayLabel,
  SETTINGS_LIMITS,
  shortTime,
  type SiteSettings,
  SOCIAL_LABELS,
  SOCIAL_NETWORKS,
} from '../domain/siteSettings'
import { saveSiteSettingsAction } from './settingsActions'

export const SITE_SETTINGS_FORM_ID = 'site-settings'

/** 6:00 to 23:30, every half hour. */
const TIME_OPTIONS = Array.from({ length: 36 }, (_, index) => {
  const minutes = 6 * 60 + index * 30
  const value = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${minutes % 60 === 0 ? '00' : '30'}`
  return { value, label: shortTime(value) }
})

export const SettingsSection = ({
  title,
  description,
  children,
}: {
  readonly title: string
  readonly description: string
  readonly children: ReactNode
}) => (
  <section className="grid gap-4 lg:grid-cols-[300px_1fr] lg:gap-10">
    <div className="flex flex-col gap-1.5">
      <h2 className="font-display text-admin-section font-semibold">{title}</h2>
      <p className="text-admin-small text-content-tertiary">{description}</p>
    </div>
    {children}
  </section>
)

const DayRow = ({
  day,
  hours,
  error,
  onChange,
}: {
  readonly day: OpeningDay
  readonly hours: DayHours
  readonly error: string | undefined
  readonly onChange: (hours: DayHours) => void
}) => {
  const label = openingDayLabel(day)
  return (
    <div className="flex flex-col gap-2">
      <div className="grid items-end gap-4 sm:grid-cols-[220px_1fr_1fr]">
        <div className="flex items-center gap-3 pb-3">
          <Switch
            checked={hours.open}
            aria-label={`Abierto ${label.toLowerCase()}`}
            onCheckedChange={(open) => onChange({ ...hours, open })}
          />
          <span
            className={`text-admin-body ${hours.open ? 'text-content-primary' : 'text-content-tertiary'}`}
          >
            {label}
          </span>
        </div>
        {hours.open ? (
          <>
            <Select
              id={`hours-${day}-from`}
              aria-label={`${label}: desde`}
              options={TIME_OPTIONS}
              value={hours.from}
              invalid={Boolean(error)}
              onChange={(from) => onChange({ ...hours, from })}
            />
            <Select
              id={`hours-${day}-to`}
              aria-label={`${label}: hasta`}
              options={TIME_OPTIONS}
              value={hours.to}
              invalid={Boolean(error)}
              onChange={(to) => onChange({ ...hours, to })}
            />
          </>
        ) : (
          <p className="pb-3 text-admin-body text-content-tertiary">Cerrado</p>
        )}
      </div>
      {error ? (
        <p className="text-admin-small text-status-error">{error}</p>
      ) : null}
    </div>
  )
}

const ShareImageField = ({
  image,
  onPick,
  onClear,
}: {
  readonly image: MediaChoice | undefined
  readonly onPick: () => void
  readonly onClear: () => void
}) => (
  <div className="flex flex-wrap items-center gap-4">
    <span className="flex h-25 w-48 shrink-0 items-center justify-center overflow-hidden rounded-image bg-surface-field text-content-tertiary">
      {image ? (
        <Image
          src={image.url}
          alt={image.altText}
          width={image.width}
          height={image.height}
          sizes="192px"
          className="size-full object-cover"
        />
      ) : (
        <ImageIcon />
      )}
    </span>
    <div className="flex flex-col gap-1.5">
      <p className="text-admin-body font-medium">Imagen para compartir</p>
      <p className="text-admin-small text-content-tertiary">
        1200 × 630. Se ve al compartir un enlace en WhatsApp o redes.
        {image ? '' : ' Sin elegir, se usa la de navike21.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={onPick}>
          {image ? 'Reemplazar' : 'Elegir imagen'}
        </Button>
        {image ? (
          <Button variant="ghost" size="sm" onClick={onClear}>
            Quitar
          </Button>
        ) : null}
      </div>
    </div>
  </div>
)

type SiteSettingsFormProps = {
  readonly settings: SiteSettings
  readonly choices: readonly MediaChoice[]
}

/** Contacto, Horario de atención, Redes sociales and SEO por defecto. */
export const SiteSettingsForm = ({
  settings: saved,
  choices,
}: SiteSettingsFormProps) => {
  const [settings, setSettings] = useState(saved)
  const [library, setLibrary] = useState(choices)
  const [isPicking, setIsPicking] = useState(false)
  const [state, action] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const next = await saveSiteSettingsAction(previous, formData)
      if (next.status === 'success') {
        toast.success(next.message ?? 'Ajustes guardados.')
      }
      return next
    },
    IDLE_FORM_STATE,
  )
  const errors = state.status === 'error' ? (state.fieldErrors ?? {}) : {}
  const update = (change: Partial<SiteSettings>) =>
    setSettings((current) => ({ ...current, ...change }))
  const shareImage = library.find(
    (choice) => choice.id === settings.shareImageId,
  )

  return (
    <form
      id={SITE_SETTINGS_FORM_ID}
      action={action}
      noValidate
      className="flex flex-col gap-10"
    >
      <input type="hidden" name="settings" value={JSON.stringify(settings)} />
      {state.status === 'error' && state.message ? (
        <Alert tone="error">{state.message}</Alert>
      ) : null}
      <SettingsSection
        title="Contacto"
        description="Aparece en el bloque Conversemos, el pie de página y los datos para Google."
      >
        <div className={`${cardClassName} grid gap-5 sm:grid-cols-2`}>
          <TextField
            id="settings-whatsapp"
            label="WhatsApp"
            value={settings.whatsapp}
            maxLength={24}
            error={errors['whatsapp']}
            placeholder="+51 991 400 860"
            onChange={(whatsapp) => update({ whatsapp })}
          />
          <TextField
            id="settings-email"
            label="Correo de contacto"
            value={settings.contactEmail}
            maxLength={SETTINGS_LIMITS.email}
            error={errors['contactEmail']}
            onChange={(contactEmail) => update({ contactEmail })}
          />
          <TextField
            id="settings-city"
            label="Ciudad"
            value={settings.city}
            maxLength={SETTINGS_LIMITS.city}
            error={errors['city']}
            onChange={(city) => update({ city })}
          />
          <TextField
            id="settings-notify"
            label="Avisos de mensajes nuevos a"
            value={settings.notifyEmail}
            maxLength={SETTINGS_LIMITS.email}
            error={errors['notifyEmail']}
            hint="A este correo llega cada mensaje del formulario. Vacío: el buzón de envíos."
            onChange={(notifyEmail) => update({ notifyEmail })}
          />
        </div>
      </SettingsSection>
      <SettingsSection
        title="Horario de atención"
        description="Mientras esté apagado, la web no muestra horario."
      >
        <div className={cardClassName}>
          <div className="flex items-center justify-between gap-4">
            <span id="hours-visible" className="text-admin-body font-medium">
              Mostrar horario en la web
            </span>
            <Switch
              checked={settings.hoursVisible}
              aria-labelledby="hours-visible"
              onCheckedChange={(hoursVisible) => update({ hoursVisible })}
            />
          </div>
          {OPENING_DAYS.map((day) => (
            <DayRow
              key={day}
              day={day}
              hours={settings.hours[day]}
              error={errors[`hours.${day}`]}
              onChange={(hours) =>
                update({ hours: { ...settings.hours, [day]: hours } })
              }
            />
          ))}
        </div>
      </SettingsSection>
      <SettingsSection
        title="Redes sociales"
        description="Solo se muestran las que tengan enlace."
      >
        <div className={`${cardClassName} grid gap-5 sm:grid-cols-2`}>
          {SOCIAL_NETWORKS.map((network) => (
            <TextField
              key={network}
              id={`settings-${network}`}
              label={SOCIAL_LABELS[network]}
              value={settings.social[network]}
              maxLength={SETTINGS_LIMITS.socialUrl}
              error={errors[`social.${network}`]}
              placeholder="Agregar enlace"
              onChange={(link) =>
                update({ social: { ...settings.social, [network]: link } })
              }
            />
          ))}
        </div>
      </SettingsSection>
      <SettingsSection
        title="SEO por defecto"
        description="Se usa en las páginas que no tengan uno propio."
      >
        <div className={cardClassName}>
          <TextField
            id="settings-seo-title"
            label="Título base"
            value={settings.seoTitle}
            maxLength={SETTINGS_LIMITS.seoTitle}
            error={errors['seoTitle']}
            onChange={(seoTitle) => update({ seoTitle })}
          />
          <TextField
            id="settings-seo-description"
            label="Descripción base"
            value={settings.seoDescription}
            maxLength={SETTINGS_LIMITS.seoDescription}
            error={errors['seoDescription']}
            multiline
            showCount
            onChange={(seoDescription) => update({ seoDescription })}
          />
          <ShareImageField
            image={shareImage}
            onPick={() => setIsPicking(true)}
            onClear={() => update({ shareImageId: null })}
          />
        </div>
      </SettingsSection>
      <div className="flex justify-end">
        <SubmitButton pendingLabel="Guardando…">Guardar cambios</SubmitButton>
      </div>
      {isPicking ? (
        <MediaPicker
          title="Elegir imagen para compartir"
          choices={library}
          selectedIds={settings.shareImageId ? [settings.shareImageId] : []}
          multiple={false}
          onConfirm={(ids) => update({ shareImageId: ids[0] ?? null })}
          onClose={() => setIsPicking(false)}
          onUploaded={(asset) => setLibrary((current) => [asset, ...current])}
        />
      ) : null}
    </form>
  )
}
