/** Server/local-tool TMDB client. Do not import this module into Client Components. */
const BASE='https://api.themoviedb.org/3';
export class TmdbClient {
 private headers:HeadersInit; private key?:string;
 constructor(env:NodeJS.ProcessEnv=process.env){this.key=env.TMDB_API_KEY;this.headers=env.TMDB_ACCESS_TOKEN?{Authorization:`Bearer ${env.TMDB_ACCESS_TOKEN}`}:{};if(!this.key&&!env.TMDB_ACCESS_TOKEN)throw new Error('TMDB_API_KEY or TMDB_ACCESS_TOKEN is required.');}
 async get<T>(path:string,params:Record<string,string|number>={}):Promise<T>{const url=new URL(`${BASE}${path}`);for(const [k,v] of Object.entries(params))url.searchParams.set(k,String(v));if(this.key)url.searchParams.set('api_key',this.key);const response=await fetch(url,{headers:this.headers,next:{revalidate:3600}});if(!response.ok)throw new Error(`TMDB request failed (${response.status})`);return response.json() as Promise<T>;}
 searchTv(query:string){return this.get<{results:unknown[]}>('/search/tv',{query,include_adult:'false',language:'en-US'});}
 tvDetails(id:number){return this.get(`/tv/${id}`,{language:'en-US'});}
 tvCredits(id:number){return this.get(`/tv/${id}/credits`,{language:'en-US'});}
 tvVideos(id:number){return this.get(`/tv/${id}/videos`,{language:'en-US'});}
 tvSimilar(id:number){return this.get(`/tv/${id}/similar`,{language:'en-US'});}
}
