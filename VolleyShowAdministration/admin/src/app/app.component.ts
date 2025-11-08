import { HttpClient } from '@angular/common/http';
import { Component, Inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { User } from './user';
import { isDevMode} from '@angular/core';
import { MatchInfoService } from './services/match-info.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})

export class AppComponent {
  title = 'VolleyShow';
  menuItems = [
    {"routerLink":"blank", "matIcon":"", "label":""}, //TODO: remove this blank menu item, it's here just to keep hamburger button space
    {"routerLink":"dashboard", "matIcon":"dashboard", "label":"Dashboard"}, 
    {"routerLink":"templates", "matIcon":"desktop_windows", "label":"Templates"}, 
    //{"routerLink":"players", "matIcon":"person", "label":"DB Giocatori"},
    {"routerLink":"settings", "matIcon":"settings", "label":"Impostazioni"},
    {"routerLink":"mobile", "matIcon":"settings_remote", "label":"Telecomando"}
  ];
  public static info:any={};
  public static current_users_connected:User[]=[];
  public static settings:any={};
  public static get current_time(){
    return AppComponent.time.getHours().toFixed()+":"+AppComponent.time.getMinutes().toFixed()+":"+AppComponent.time.getSeconds().toFixed();
  }
  public static isConnected=false;


  static time:Date=new Date();
  static httpClient:HttpClient;
  static base_url="/volleyshow";
  version="";


  // base_url="";
  disabledApply=false;

  static autoUpdateInterval:any;
  static autoUpdate=false;

  constructor(
    private router:Router,
    private http:HttpClient,
    private _snackBar: MatSnackBar,
    private matchInfoService: MatchInfoService
  ){

    
    AppComponent.httpClient=this.http;
    this.getVersion();
    this.getConfig();
    this.navigate("/mobile");
    
    // Faccio un get delle informazioni di match
    AppComponent.getInfo(); //TODO: Pulire, c'è gia la funzione di startUpdate, perche separare?
    // Avvio la funzione che aggiorna il tempo attuale dell'app
    setInterval(this.refreshTime,1000); //TODO: Pulire questo mettendo il timer dentro la funzione o nominando questo timer
                                        //TODO: Capire se questa funzione serve effettivamente
    // Avvio un timer in cui faccio get delle informazioni di match
    AppComponent.startUpdate();
    
    console.log(AppComponent.base_url);
  }

  /**
   * Set timer to update match info
   * Set autoUpdate to true
   */
  static startUpdate(){
    AppComponent.autoUpdateInterval=setInterval(AppComponent.getInfo,10*1000); //TODO: Change back to 2000
    AppComponent.autoUpdate=true;
  }

  /**
   * Stops the timer that updates match info
   * Stops autoupdate
   */
  static stopUpdate(){
    clearInterval(AppComponent.autoUpdateInterval);
    AppComponent.autoUpdate=false;
  }


  /**
   * Get configurations from server, what kind of configurations ? 
   */
  getConfig(){
    this.http.get(AppComponent.base_url+"/getconfig").subscribe((result:any)=>{
      AppComponent.settings=result.settings;
      console.log("AppComponent calling /getconfig", result); //TODO: Clear this debug comment

    });
  }

  getVersion(){
    this.http.get(AppComponent.base_url+"/getversion").subscribe((result:any)=>{
      this.version=result.version;
      console.log("AppComponent calling /getversion", result); //TODO: Remove this debug comment
    });
  }

  public static getInfo(){

    //TODO: [DP] Qui abbiamo iniziato ad isolare le info di partita nel sevizio MatchInfoService
    // Va escluso anche l'aggiornamento delle cose non necessarie, probabilmente negli attributi
    // time, isConnected, info
    /*
    var matchInfoService = Inject(MatchInfoService); //TODO: Da rivedere perche se questa deve essere richiamabile come static mi devo inizializzare matchinfoservice ogni volta --> non bello
    const matchInfoRef = matchInfoService.getMatchInfo();

    AppComponent.time=new Date(matchInfoRef.time);
    AppComponent.isConnected=matchInfoRef.connected;
    AppComponent.info=matchInfoRef;
    console.log("Updated appcomponent.info", AppComponent.info);
    */
  }




  navigate(link:string){
    this.router.navigate([link]);
  }

  logout(){
    
  }

 
  public static saveConfig(oncomplete:any=null){
    let config:any={};
    config.settings=AppComponent.settings;

    let b64=btoa(JSON.stringify(config));
    console.log(b64);
    
    AppComponent.httpClient.get(AppComponent.base_url+"/saveconfig",{params:{config:b64}}).subscribe((result:any)=>{
      if(oncomplete)
        oncomplete();
    });

  }

  

  refreshTime(){
    AppComponent.time.setSeconds(AppComponent.time.getSeconds() + 1);
  }

}
