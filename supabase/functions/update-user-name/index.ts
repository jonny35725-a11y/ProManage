import { createClient } from 'npm:@supabase/supabase-js@2.58.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      console.error('Auth error:', authError);
      throw new Error('Unauthorized');
    }

    console.log('Authenticated user:', user.id);

    const { data: currentUser, error: userError } = await supabaseClient
      .from('users')
      .select('is_master')
      .eq('id', user.id)
      .single();

    console.log('Current user data:', currentUser, 'Error:', userError);

    if (userError || !currentUser?.is_master) {
      throw new Error('Only master users can update other users');
    }

    const { userId, name } = await req.json();
    console.log('Request body:', { userId, name });

    if (!userId || name === undefined) {
      throw new Error('userId and name are required');
    }

    const { data: updateData, error: updateError } = await supabaseClient
      .from('users')
      .update({ name })
      .eq('id', userId)
      .select();

    console.log('Update result:', { updateData, updateError });

    if (updateError) {
      throw updateError;
    }

    return new Response(
      JSON.stringify({ success: true, data: updateData }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      },
    );
  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      },
    );
  }
});