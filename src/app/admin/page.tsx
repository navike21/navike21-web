export default function AdminHomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6">
      <p className="font-mono text-admin-label text-content-accent uppercase">
        Gestor de contenido
      </p>
      <h1 className="font-display text-admin-title font-light">
        Muy pronto aquí
      </h1>
      <div className="rounded-card border border-line-subtle bg-surface-panel p-6">
        <p className="text-admin-body text-content-secondary">
          El acceso y los módulos del gestor llegan en los siguientes bloques.
        </p>
      </div>
    </main>
  )
}
