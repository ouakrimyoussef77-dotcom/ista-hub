const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = "https://bukinikdrmoymvjyffce.supabase.co";
const supabaseKey = "sb_publishable_efno4pGbVz_YGAN0rwV_TA_SfWrPlZN";

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log("Checking if schedules table exists...");
  const { data: sData, error: sError } = await supabase.from('schedules').select('*').limit(1);
  if (sError) {
    console.log("schedules check failed:", sError.message, JSON.stringify(sError));
  } else {
    console.log("schedules check succeeded! Table exists.");
  }

  console.log("Checking if grades table exists...");
  const { data: gData, error: gError } = await supabase.from('grades').select('*').limit(1);
  if (gError) {
    console.log("grades check failed:", gError.message, JSON.stringify(gError));
  } else {
    console.log("grades check succeeded! Table exists.");
  }
}

main();
