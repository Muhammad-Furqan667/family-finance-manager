import { supabase, usernameToAuthEmail } from '../supabase/client'

/**
 * Registers a brand new family + the first admin user.
 * Steps:
 *  1. Check username availability.
 *  2. Create the auth user (synthetic email + real password).
 *  3. Create the family row.
 *  4. Create the profile row (role = admin).
 *  5. Seed default income/expense categories.
 */
export async function registerFamily({ familyName, fullName, username, password }) {
  const { data: available, error: availError } = await supabase.rpc(
    'is_username_available',
    { p_username: username }
  )
  if (availError) throw availError
  if (!available) {
    throw new Error('This username is already taken. Please choose another one.')
  }

  const authEmail = usernameToAuthEmail(username)

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: authEmail,
    password,
  })
  if (signUpError) {
    if (signUpError.message?.toLowerCase().includes('already registered')) {
      throw new Error('This username is already taken. Please choose another one.')
    }
    // Supabase default SMTP rejects non-team emails as "invalid" when
    // "Confirm email" is ON. Surface a friendly message instead.
    if (
      signUpError.message?.toLowerCase().includes('invalid') ||
      signUpError.message?.toLowerCase().includes('not authorized')
    ) {
      throw new Error(
        'Registration is blocked by email settings. Please disable "Confirm email" in your Supabase project under Authentication → Settings.'
      )
    }
    throw signUpError
  }

  const userId = signUpData.user?.id
  if (!userId) {
    throw new Error('Registration failed. Please try again.')
  }

  // Always explicitly sign in to guarantee an active, authenticated session
  // before inserting into families / profiles. Even when email confirmation is
  // OFF, signUp() does not always return a session synchronously on the first
  // call (e.g. rate-limited or first-time SMTP setup), so we cannot rely on
  // signUpData.session being present.
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  })
  if (signInError) throw signInError

  const { data: family, error: familyError } = await supabase
    .from('families')
    .insert({ name: familyName })
    .select()
    .single()
  if (familyError) throw familyError

  const { error: profileError } = await supabase.from('profiles').insert({
    id: userId,
    family_id: family.id,
    full_name: fullName,
    username,
    role: 'admin',
  })
  if (profileError) throw profileError

  const { error: seedError } = await supabase.rpc('seed_default_categories', {
    p_family_id: family.id,
  })
  if (seedError) throw seedError

  return { userId, familyId: family.id }
}

/**
 * Logs a user in using username + password by first resolving the
 * synthetic auth email tied to that username.
 */
export async function loginWithUsername({ username, password }) {
  const { data: rows, error: lookupError } = await supabase.rpc(
    'get_auth_email_for_username',
    { p_username: username }
  )
  if (lookupError) throw lookupError

  const authEmail = rows?.[0]?.auth_email
  if (!authEmail) {
    throw new Error('Invalid username or password.')
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  })
  if (error) {
    throw new Error('Invalid username or password.')
  }
  return data
}

/**
 * Admin creates a new member (or admin) account inside their own
 * family. This uses a normal client-side signUp call; because the
 * acting admin's session would be replaced by the new user's session
 * after signUp, we immediately sign back in as the admin afterwards.
 */
export async function createFamilyMember({
  familyId,
  fullName,
  username,
  password,
  role = 'member',
  adminUsername,
  adminPassword,
}) {
  const { data: available, error: availError } = await supabase.rpc(
    'is_username_available',
    { p_username: username }
  )
  if (availError) throw availError
  if (!available) {
    throw new Error('This username is already taken. Please choose another one.')
  }

  const authEmail = usernameToAuthEmail(username)

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: authEmail,
    password,
  })
  if (signUpError) {
    if (
      signUpError.message?.toLowerCase().includes('invalid') ||
      signUpError.message?.toLowerCase().includes('not authorized')
    ) {
      throw new Error(
        'Registration is blocked by email settings. Please disable "Confirm email" in your Supabase project under Authentication → Settings.'
      )
    }
    throw signUpError
  }

  const userId = signUpData.user?.id
  if (!userId) throw new Error('Failed to create member.')

  // Re-authenticate as the admin, since signUp may have switched the
  // active session to the newly created user.
  if (adminUsername && adminPassword) {
    await loginWithUsername({ username: adminUsername, password: adminPassword })
  }

  const { error: profileError } = await supabase.from('profiles').insert({
    id: userId,
    family_id: familyId,
    full_name: fullName,
    username,
    role,
  })
  if (profileError) throw profileError

  return { userId }
}

export async function logout() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getCurrentProfile() {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  if (error) return null
  return data
}
