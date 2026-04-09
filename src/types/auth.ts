export type UserRole = 'resident' | 'official'

export interface Profile {
  id: string
  display_name: string | null
  role: UserRole
  updated_at: string | null
}
