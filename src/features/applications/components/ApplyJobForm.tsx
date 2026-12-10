import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { Job } from '../../jobs/types/job'
import { useJobBoardStore } from '../state/useJobBoardStore'

const applicationSchema = z.object({
  applicantName: z.string().min(2, 'Вкажіть ПІБ'),
  email: z.string().email('Вкажіть коректну email-адресу'),
  profileUrl: z.union([z.literal(''), z.string().url('Вкажіть коректне посилання')]),
  coverLetter: z.string().min(20, 'Супровідний лист має містити щонайменше 20 символів'),
})

type ApplicationValues = z.infer<typeof applicationSchema>

export function ApplyJobForm({ job }: { job: Job }) {
  const [submitted, setSubmitted] = useState(false)
  const submitApplication = useJobBoardStore((state) => state.submitApplication)
  const mutation = useMutation({
    mutationFn: async (values: ApplicationValues) => {
      await Promise.resolve()
      submitApplication({
        ...values,
        jobId: job.id,
        jobTitle: job.title,
        companyName: job.companyName,
      })
    },
    onSuccess: () => setSubmitted(true),
  })
  const { register, handleSubmit, formState: { errors } } = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { applicantName: '', email: '', profileUrl: '', coverLetter: '' },
  })

  return (
    <section className="card form-card mt-4">
      <div className="card-body">
        <h2 className="h4 mb-3">Відгукнутися на вакансію</h2>
        {submitted ? (
          <div className="alert alert-success mb-0" role="status">Ваш відгук надіслано! Статус можна відстежувати у розділі «Мої відгуки».</div>
        ) : (
          <form onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
            {mutation.isError && <div className="alert alert-danger" role="alert">Не вдалося надіслати заявку. Спробуйте ще раз.</div>}
            <div className="row g-3">
              <ApplicationField label="ПІБ" error={errors.applicantName?.message}><input className="form-control" autoComplete="name" {...register('applicantName')} /></ApplicationField>
              <ApplicationField label="Email" error={errors.email?.message}><input className="form-control" type="email" autoComplete="email" {...register('email')} /></ApplicationField>
              <ApplicationField label="Посилання на GitHub / LinkedIn" error={errors.profileUrl?.message} wide>
                <input className="form-control" type="url" placeholder="https://..." {...register('profileUrl')} />
              </ApplicationField>
              <ApplicationField label="Супровідний лист" error={errors.coverLetter?.message} wide>
                <textarea className="form-control" rows={5} {...register('coverLetter')} />
              </ApplicationField>
            </div>
            <button className="btn btn-primary mt-3" type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              {mutation.isPending ? 'Надсилаємо...' : 'Надіслати відгук'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

function ApplicationField({ label, error, wide, children }: { label: string; error?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? 'col-12' : 'col-md-6'}>
      <label className="form-label">{label}{children}</label>
      {error && <div className="text-danger small mt-1">{error}</div>}
    </div>
  )
}
