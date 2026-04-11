'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { getBandColor, getBandLabel, type SeverityBand, calculateSeverityScore } from '@/lib/scoring';
import { Loader2 } from 'lucide-react';

const schema = z.object({
  region_id: z.string().uuid(),
  poverty_index: z.number().min(0).max(1),
  literacy_rate: z.number().min(0).max(100),
  health_access: z.number().min(0).max(100),
  employment_rate: z.number().min(0).max(100),
  housing_quality: z.number().min(0).max(100),
  water_sanitation_access: z.number().min(0).max(100),
  override_band: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NO_NEED']).optional(),
  override_justification: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function SubmitMetrics() {
  const [mlPreview, setMlPreview] = useState<{ score: number; band: SeverityBand; reasoning: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      poverty_index: 0.5,
      literacy_rate: 50,
      health_access: 50,
      employment_rate: 50,
      housing_quality: 50,
      water_sanitation_access: 50,
    }
  });

  const previewMetrics = () => {
    const values = form.getValues();
    const result = calculateSeverityScore({
      poverty_index: values.poverty_index,
      literacy_rate: values.literacy_rate,
      health_access: values.health_access,
      employment_rate: values.employment_rate,
      housing_quality: values.housing_quality,
      water_sanitation_access: values.water_sanitation_access,
    });
    
    // Simulate what the backend will deterministically calculate
    let band: SeverityBand = 'NO_NEED';
    if (result.score >= 0.8) band = 'CRITICAL';
    else if (result.score >= 0.6) band = 'HIGH';
    else if (result.score >= 0.4) band = 'MEDIUM';
    else if (result.score >= 0.2) band = 'LOW';
    
    setMlPreview({ score: result.score, band, reasoning: result.reasoning });
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const response = await fetch('/api/metrics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          region_id: data.region_id,
          metrics: {
            poverty_index: data.poverty_index,
            literacy_rate: data.literacy_rate,
            health_access: data.health_access,
            employment_rate: data.employment_rate,
            housing_quality: data.housing_quality,
            water_sanitation_access: data.water_sanitation_access,
          },
          override_band: data.override_band,
          override_justification: data.override_justification,
        }),
      });

      if (!response.ok) throw new Error('Submission failed');
      
      setSuccess(true);
      form.reset();
      setMlPreview(null);
    } catch (error) {
      console.error(error);
      alert('Failed to submit. Check console.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center bg-green-50 rounded-xl mt-8">
        <h2 className="text-2xl font-bold text-green-800 mb-4">Submission Successful</h2>
        <p className="text-green-700">Metrics are now pending approval by Government Officers.</p>
        <button onClick={() => setSuccess(false)} className="mt-6 px-4 py-2 bg-green-600 text-white rounded-md">
          Submit Another Region
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 mt-8 bg-white shadow-xl rounded-2xl border border-gray-100">
      <h1 className="text-3xl font-bold mb-2">Submit Region Metrics</h1>
      <p className="text-gray-500 mb-8">Data is cryptographically tied to your NGO profile and public trails remain transparent.</p>
      
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-1">Region ID (UUID)</label>
            <input {...form.register('region_id')} className="w-full border p-2 rounded-md" placeholder="e.g. 123e4567-e89b-12d3-a456-..." />
            {form.formState.errors.region_id && <p className="text-red-500 text-xs mt-1">{form.formState.errors.region_id.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Poverty Index (0-1)</label>
            <input type="number" step="0.01" {...form.register('poverty_index', { valueAsNumber: true })} className="w-full border p-2 rounded-md" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Literacy Rate (0-100)</label>
            <input type="number" step="1" {...form.register('literacy_rate', { valueAsNumber: true })} className="w-full border p-2 rounded-md" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Health Access (0-100)</label>
            <input type="number" step="1" {...form.register('health_access', { valueAsNumber: true })} className="w-full border p-2 rounded-md" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Employment Rate (0-100)</label>
            <input type="number" step="1" {...form.register('employment_rate', { valueAsNumber: true })} className="w-full border p-2 rounded-md" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Housing Quality (0-100)</label>
            <input type="number" step="1" {...form.register('housing_quality', { valueAsNumber: true })} className="w-full border p-2 rounded-md" />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Water & Sanitation (0-100)</label>
            <input type="number" step="1" {...form.register('water_sanitation_access', { valueAsNumber: true })} className="w-full border p-2 rounded-md" />
          </div>
        </div>

        <button 
          type="button" 
          onClick={previewMetrics}
          className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-lg transition-colors border border-gray-300"
        >
          Preview ML Band Score
        </button>

        {mlPreview && (
          <div className={`p-6 rounded-xl text-white ${getBandColor(mlPreview.band)}`}>
            <h3 className="text-xl font-bold mb-2">Algorithm Suggests: {getBandLabel(mlPreview.band)}</h3>
            <p className="text-sm opacity-90 mb-1">Raw Score: {(mlPreview.score * 100).toFixed(1)} / 100</p>
            <p className="text-sm opacity-90">{mlPreview.reasoning}</p>
          </div>
        )}

        <div className="border-t pt-6">
          <h3 className="font-semibold mb-4 text-gray-800">Human Override (Optional)</h3>
          <p className="text-sm text-gray-500 mb-4">If you believe the ML score misrepresents the reality on the ground, propose an override. This strictly requires Gov Officer approval.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Override Band</label>
              <select {...form.register('override_band')} className="w-full border p-2 rounded-md bg-white">
                <option value="">No Override</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
                <option value="NO_NEED">No Need</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Justification</label>
              <textarea {...form.register('override_justification')} className="w-full border p-2 rounded-md" rows={2} placeholder="Explain why the local context deviates from the metrics..."></textarea>
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={submitting}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center disabled:opacity-50"
        >
          {submitting ? <Loader2 className="animate-spin mr-2" /> : null}
          Submit to Government Queue
        </button>
      </form>
    </div>
  );
}
