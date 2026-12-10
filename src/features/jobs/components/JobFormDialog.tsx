import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useCreateJob } from '../hooks/useJobsQuery'

const jobSchema = z.object({
  title: z.string().min(3, 'Вкажіть назву вакансії'),
  companyName: z.string().min(2, 'Вкажіть назву компанії'),
  category: z.string().min(2, 'Вкажіть категорію'),
  jobType: z.string().min(2, 'Вкажіть тип зайнятості'),
  location: z.string().min(2, 'Вкажіть локацію'),
  salary: z.string(),
  description: z.string().min(20, 'Опис має містити щонайменше 20 символів'),
  publicationDate: z.string(),
})

type JobFormValues = z.infer<typeof jobSchema>

export function JobFormDialog({ onClose }: { onClose: () => void }) {
  const createJob = useCreateJob()
  const { register, handleSubmit, formState: { errors } } = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      jobType: 'Full-time',
      publicationDate: new Date().toISOString(),
      salary: '',
    },
  })

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !createJob.isPending) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [createJob.isPending, onClose])

  const submit = handleSubmit(async (values) => {
    try {
      await createJob.mutateAsync({ ...values, salary: values.salary || null })
      onClose()
    } catch {
      // Mutation error is rendered below.
    }
  })

  return (
    <div className="modal-backdrop-custom" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !createJob.isPending) onClose()
    }}>
      <section className="modal-dialog-custom card" role="dialog" aria-modal="true" aria-labelledby="job-form-title">
        <div className="card-header d-flex align-items-center justify-content-between">
          <h2 className="h5 mb-0" id="job-form-title">Додати вакансію</h2>
          <button className="btn-close" type="button" aria-label="Закрити" onClick={onClose} disabled={createJob.isPending} />
        </div>
        <form onSubmit={submit}>
          <div className="card-body">
            {createJob.isError && <div className="alert alert-danger" role="alert">Не вдалося створити вакансію. Спробуйте ще раз.</div>}
            <div className="row g-3">
              <FormField label="Назва вакансії" error={errors.title?.message}><input className="form-control" {...register('title')} /></FormField>
              <FormField label="Компанія" error={errors.companyName?.message}><input className="form-control" {...register('companyName')} /></FormField>
              <FormField label="Категорія" error={errors.category?.message}><input className="form-control" placeholder="Наприклад, Software Development" {...register('category')} /></FormField>
              <FormField label="Тип зайнятості" error={errors.jobType?.message}><input className="form-control" placeholder="Full-time, Contract..." {...register('jobType')} /></FormField>
              <FormField label="Локація" error={errors.location?.message}><input className="form-control" placeholder="Worldwide / Europe" {...register('location')} /></FormField>
              <FormField label="Зарплата" error={errors.salary?.message}><input className="form-control" placeholder="Необов'язково" {...register('salary')} /></FormField>
              <FormField label="Опис" error={errors.description?.message} wide><textarea className="form-control" rows={5} {...register('description')} /></FormField>
            </div>
          </div>
          <div className="card-footer d-flex justify-content-end gap-2">
            <button className="btn btn-outline-secondary" type="button" onClick={onClose} disabled={createJob.isPending}>Скасувати</button>
            <button className="btn btn-primary" type="submit" disabled={createJob.isPending}>
              {createJob.isPending && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              {createJob.isPending ? 'Публікуємо...' : 'Опублікувати'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function FormField({ label, error, wide, children }: { label: string; error?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? 'col-12' : 'col-md-6'}>
      <label className="form-label">{label}{children}</label>
      {error && <div className="text-danger small mt-1">{error}</div>}
    </div>
  )
}
