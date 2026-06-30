import { supabase } from '../supabase/client'

export async function fetchCategories(table, familyId) {
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('family_id', familyId)
    .order('name', { ascending: true })
  if (error) throw error
  return data
}

export async function addCategory(table, familyId, name) {
  const { data, error } = await supabase
    .from(table)
    .insert({ family_id: familyId, name })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function editCategory(table, id, name) {
  const { data, error } = await supabase
    .from(table)
    .update({ name })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function removeCategory(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}
