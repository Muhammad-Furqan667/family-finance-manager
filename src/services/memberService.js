import { supabase } from '../supabase/client'

export async function fetchFamilyMembers(familyId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('family_id', familyId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function setMemberRole(id, role) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteMember(id) {
  const { error } = await supabase.from('profiles').delete().eq('id', id)
  if (error) throw error
}
