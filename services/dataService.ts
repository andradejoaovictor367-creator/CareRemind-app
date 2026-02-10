
import { supabase } from '../lib/supabase';
import { SeniorProfile, Medication } from '../types';

export const dataService = {
  /**
   * Fetches the profile of the currently logged-in caregiver.
   */
  async getProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
      
    if (error) {
      console.error("Error fetching profile:", error);
      return null;
    }
    return data;
  },

  /**
   * Updates existing profile data (Trigger handles initial creation).
   */
  async updateProfile(fullName: string, phone: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No active session found.');

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        phone: phone
      })
      .eq('id', user.id);
    
    if (error) throw error;
  },

  /**
   * Saves the medication routine (Senior + Medications) to the database.
   */
  async saveRoutine(senior: SeniorProfile, medications: Medication[]) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be logged in to save a routine.');

    // 1. Upsert Senior
    const { data: seniorData, error: seniorError } = await supabase
      .from('seniors')
      .upsert({
        caregiver_id: user.id,
        name: senior.name,
        phone: senior.phone,
        timezone: senior.timezone,
        language: senior.language,
        autonomy: senior.autonomy
      }, { onConflict: 'caregiver_id' })
      .select()
      .single();

    if (seniorError) throw seniorError;

    // 2. Clean up old medications
    await supabase.from('medications').delete().eq('senior_id', seniorData.id);

    // 3. Insert new Medications
    const medsToInsert = medications.map(m => ({
      senior_id: seniorData.id,
      name: m.name,
      purpose: m.purpose,
      dosage: m.dosage,
      time: m.time,
      risk: m.risk,
      start_date: m.startDate,
      duration_days: m.durationDays,
      frequency_per_day: m.frequencyPerDay
    }));

    const { error: medsError } = await supabase
      .from('medications')
      .insert(medsToInsert);

    if (medsError) throw medsError;
    
    return seniorData.id;
  },

  /**
   * Loads the most recent senior profile and their medications.
   */
  async getLatestRoutine() {
    const { data: senior, error } = await supabase
      .from('seniors')
      .select(`
        *,
        medications (*)
      `)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    if (error) {
      console.error("Error fetching routine:", error);
      return null;
    }
    
    // Transform DB fields to frontend interface
    if (senior && senior.medications) {
      senior.medications = senior.medications.map((m: any) => ({
        ...m,
        startDate: m.start_date,
        durationDays: m.duration_days,
        frequencyPerDay: m.frequency_per_day
      }));
    }
    
    return senior;
  }
};
