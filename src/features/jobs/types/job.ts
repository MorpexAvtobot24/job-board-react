export type Job = {
  id: string
  title: string
  companyName: string
  companyLogo: string | null
  category: string
  jobType: string
  location: string
  salary: string | null
  publicationDate: string
  description: string
  url: string
  isLocal?: boolean
}

export type JobCategory = {
  slug: string
  name: string
}

export type RemotiveJobDto = {
  id: number
  url: string
  title: string
  company_name: string
  company_logo: string | null
  category: string
  job_type: string
  candidate_required_location: string
  salary: string
  publication_date: string
  description: string
}

export type JobApplication = {
  id: string
  jobId: string
  jobTitle: string
  companyName: string
  applicantName: string
  email: string
  profileUrl: string
  coverLetter: string
  appliedAt: string
  status: 'applied' | 'interview' | 'offer' | 'rejected'
}

export type NewJobInput = Omit<Job, 'id' | 'companyLogo' | 'url' | 'isLocal'> & {
  companyLogo?: string | null
}
