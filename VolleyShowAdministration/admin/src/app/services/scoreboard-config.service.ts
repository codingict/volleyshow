import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isDevMode} from '@angular/core';
import { Observable } from 'rxjs';
import { AppComponent } from '../app.component';

@Injectable({
  providedIn: 'root'
})
export class ScoreboardConfigService {
  //TODO: [DP] to put in config file
  private base_url="/volleyshow";
  //TODO: [DP] to re-check
  private httpClient:HttpClient;

  private scoreboardConfig : any = {};
  private templateConfig : any = {};
  settings: any;

  constructor(private http:HttpClient) {
    this.httpClient = this.http;

    if(isDevMode()){
      this.base_url="http://localhost:8888/volleyshow";
      //this.base_url="http://192.168.1.51:8888/volleyshow";
    }

    console.log("🌟 ScoreboardConfig instanciated"); //TODO: Remove this debug comment
  }

  /**
   * Set Scoreboard config
   * @param config 
   */

  setScoreboardConfig(config : any): Observable<any[]> {
    let b64=btoa(JSON.stringify(config));
    console.log("Setting config values to pass", config);
    const url = `${this.base_url}/saveconfig`;
    return this.http.get<any[]>(url, {params:{config:b64}});
  }

  /**
   * Get scoreboard config
   */
  getScoreboardConfig(): Observable<any[]> {
    const url = `${this.base_url}/getconfig`;
    return this.http.get<any[]>(url);
  }

  /**
   * 
   * @param config 
   */
  setTemplateConfig(templateName : string, config : any): Observable<any[]> {
    console.log("Setting template config to pass", config);
    const url = `${this.base_url}/saveTemplateConfig?templateName=${templateName}`;
    return this.http.post<any[]>(url, config);
  }

  /**
   * 
   * @param config 
   */
  getTemplateConfig(templateName : string){
    console.log("Getting template Config");
    console.log("Getting values", templateName);

    const url = `${this.base_url}/getTemplateConfig?templateName=${templateName}`;
    return this.http.get<any[]>(url);
  }

}
