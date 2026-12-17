'use client'

import { useState, type ComponentPropsWithRef } from 'react'

import { EyeIcon, EyeOffIcon } from '../../atoms/icon'
import { inputClassName } from './Field'

type PasswordInputProps = Omit<ComponentPropsWithRef<'input'>, 'type'>

export const PasswordInput = (props: PasswordInputProps) => {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`${inputClassName} pr-12`}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-content-tertiary hover:text-content-primary"
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  )
}
