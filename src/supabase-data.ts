import { getSupabaseClient } from './supabase-auth'

export interface AlumniCardRow { profile_id: string; city: string | null; sector: string | null; job_title: string | null; company: string | null; bio: string | null; linkedin_url: string | null; is_verified: boolean; avg_rating: number; review_count: number; profiles?: { full_name: string; department: string | null; graduation_year: number | null; avatar_url: string | null } }

export async function fetchAlumniDirectory() { const client = getSupabaseClient(); const { data, error } = await client.from('alumni_profiles').select('profile_id, city, sector, job_title, company, bio, linkedin_url, is_verified, avg_rating, review_count, profiles:profile_id(full_name, department, graduation_year, avatar_url)').order('avg_rating', { ascending: false }); if (error) throw error; return (data ?? []) as unknown as AlumniCardRow[]; }

export async function fetchMyAppointments(userId: string) { const client = getSupabaseClient(); const { data, error } = await client.from('mentoring_appointments').select('id, student_id, alumni_id, scheduled_at, duration_minutes, topic, status, created_at').or('student_id.eq.' + userId + ',alumni_id.eq.' + userId).order('scheduled_at', { ascending: false }); if (error) throw error; return data ?? []; }

export async function fetchOpportunities() { const client = getSupabaseClient(); const { data, error } = await client.from('opportunities').select('*').eq('is_active', true).order('created_at', { ascending: false }); if (error) throw error; return data ?? []; }

export async function fetchEvents() { const client = getSupabaseClient(); const { data, error } = await client.from('events').select('*').order('starts_at', { ascending: true }); if (error) throw error; return data ?? []; }

export async function fetchNotifications(userId: string) { const client = getSupabaseClient(); const { data, error } = await client.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }); if (error) throw error; return data ?? []; }