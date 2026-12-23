import { getSupabaseClient } from './supabase-auth'

export interface MentoringReviewInput { appointmentId: string; studentId: string; alumniId: string; rating: number; comment?: string }

export async function submitMentoringReview(input: MentoringReviewInput) { if (input.rating < 1 || input.rating > 5) throw new Error('Puan 1 ile 5 arasinda olmalidir.'); const client = getSupabaseClient(); const { data, error } = await client.from('mentoring_reviews').insert({ appointment_id: input.appointmentId, student_id: input.studentId, alumni_id: input.alumniId, rating: input.rating, comment: input.comment?.trim() || null }).select().single(); if (error) throw error; return data; }

export async function listAlumniReviews(alumniId: string) { const client = getSupabaseClient(); const { data, error } = await client.from('mentoring_reviews').select('id, appointment_id, student_id, rating, comment, created_at').eq('alumni_id', alumniId).order('created_at', { ascending: false }); if (error) throw error; return data ?? []; }