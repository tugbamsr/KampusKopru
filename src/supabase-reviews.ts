import { getSupabaseClient } from './supabase-auth'

export interface MentoringReviewInput {
  appointmentId: string
  studentId: string
  alumniId: string
  rating: number
  comment?: string
}

export interface MentoringReviewRow {
  id: string
  appointment_id: string
  student_id: string
  alumni_id: string
  rating: number
  comment: string | null
  created_at?: string
}

export async function submitMentoringReview(
  input: MentoringReviewInput,
): Promise<MentoringReviewRow> {
  if (input.rating < 1 || input.rating > 5) {
    throw new Error('Puan 1 ile 5 arasinda olmalidir.')
  }

  const client = getSupabaseClient()
  const payload = {
    appointment_id: input.appointmentId,
    student_id: input.studentId,
    alumni_id: input.alumniId,
    rating: input.rating,
    comment: input.comment?.trim() || null,
  }

  const { data, error } = await client
    .from('mentoring_reviews')
    .insert(payload as never)
    .select()
    .single()

  if (error) throw error
  return data as MentoringReviewRow
}