import { supabase } from '../config/supabase.js'

// Writes down what an admin did. A logging problem must not undo or block the action itself
export async function logAction(admin, action, target_id, target_name, reason = null) {
  const { error } = await supabase.from('admin_actions').insert({ admin_id: admin.id, action, target_id, target_name, reason })
  if (error) console.error('Could not save to the activity log:', error.message)
}
