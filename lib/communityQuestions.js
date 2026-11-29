import {getSupabase,supabaseConfigured} from './supabase';

export {supabaseConfigured};
export const QUESTION_CATEGORIES=['Family','Prayer','First steps','Fasting'];

export async function listCommunityQuestions({search='',category='All'}={}){
 let query=getSupabase()
  .from('community_questions')
  .select('id,question,category,display_name,created_at,is_featured,answers:community_answers(count)')
  .eq('status','published')
  .order('created_at',{ascending:false})
  .limit(100);
 if(category!=='All')query=query.eq('category',category);
 const term=search.trim().replace(/[%_]/g,'\\$&');
 if(term)query=query.ilike('question',`%${term}%`);
 const{data,error}=await query;
 if(error)throw error;
 if(!data)throw new Error('The community questions response was empty.');
 return data.map(question=>({...question,answerCount:question.answers?.[0]?.count??0}));
}

export async function getCommunityQuestion(id){
 const{data,error}=await getSupabase()
  .from('community_questions')
  .select('id,question,category,display_name,created_at,answers:community_answers(id,body,display_name,created_at)')
  .eq('id',id)
  .eq('status','published')
  .single();
 if(error)throw error;
 if(!data)throw new Error('This community question is no longer available.');
 return{...data,answers:Array.isArray(data.answers)?data.answers:[]};
}

export async function submitCommunityQuestion({question,category,displayName=''}){
 const cleanedQuestion=question.trim();
 const cleanedName=displayName.trim()||'Anonymous';
 if(cleanedQuestion.length<12||cleanedQuestion.length>500)throw new Error('Questions must be between 12 and 500 characters.');
 if(!QUESTION_CATEGORIES.includes(category))throw new Error('Choose a valid question category.');
 if(cleanedName.length>40)throw new Error('Display names must be 40 characters or fewer.');

 const client=getSupabase();
 const{data:sessionData,error:sessionError}=await client.auth.getSession();
 if(sessionError)throw sessionError;
 let userId=sessionData.session?.user.id;
 if(!userId){
  const{data,error}=await client.auth.signInAnonymously();
  if(error)throw error;
  userId=data.user?.id;
 }
 if(!userId)throw new Error('Supabase did not return an anonymous member account.');

 const{error}=await client.from('community_questions').insert({
  question:cleanedQuestion,
  category,
  display_name:cleanedName,
  status:'pending',
  created_by:userId
 });
 if(error)throw error;
}
