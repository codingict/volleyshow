import { Component, Inject, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { AppComponent } from '../app.component';
import { MatDialog,MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatchInfoService } from '../services/match-info.service';




@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  
})
export class DashboardComponent implements OnInit {
  
  @ViewChild("modalTime")
  modalTime:any;
  modalTimeRef:any;
  date:Date=new Date();
  time:any;
  idplayerlist="";
  id_team="";
  
  id_player_selected="";
  directory_selected="players";
  filename="Partita del "+new Date().toISOString();
  mute:boolean=false;
  
  get current_time(){
    return AppComponent.current_time;
  }

  
  get isConnected(){
    return AppComponent.isConnected;
  }

  get info(){
    return AppComponent.info;
    // return MatchInfoService.getMatchInfo();
  }

  get autoUpdate(){
    return AppComponent.autoUpdate;
  }
 
  get base_url(){
    return AppComponent.base_url;
  }

  templates:any=[];

   
  constructor(
    private dialog:MatDialog,
    private modalDownloadImgs:MatDialog,
    private _snackBar: MatSnackBar,
    private matchInfoService: MatchInfoService
  ) {
    
   }

  ngOnInit(): void {
      this.time=this.date.getHours()+":"+this.date.getMinutes();
      this.getTemplates();
      
  }


  openSetTime(){
    const now=new Date();
    this.modalTimeRef=this.dialog.open(this.modalTime);
  }

  setTime(){

    let timestamp=this.date.getFullYear()+"-"+(this.date.getMonth()+1)+"-"+this.date.getDate()+" "+this.time+":00";
    AppComponent.httpClient.get(AppComponent.base_url+"/settime?timestamp="+timestamp).subscribe((result:any)=>{
      this.modalTimeRef.close();
    });
  }

  connect(){
    AppComponent.httpClient.get(AppComponent.base_url+"/connect").subscribe((result:any)=>{
      AppComponent.isConnected=result.result;
    });
  }


  /**
   * Sends inputed match info values to the VolleyShow server
   */
  sendValue(){
    //TODO: Clean this up
    this.matchInfoService.setMatchInfo();
  }

  onAutoUpdate(event: MatSlideToggleChange){
    if(event.checked){
      AppComponent.startUpdate();
      AppComponent.httpClient.get(AppComponent.base_url+"/setsource?source="+AppComponent.settings.source).subscribe(()=>{

      });
    }else{
      AppComponent.stopUpdate();
      AppComponent.httpClient.get(AppComponent.base_url+"/setsource?source=").subscribe(()=>{

      });

    }
  }

  addPlayer(team:any){
    let p:any={};
    p.number="";
    p.name="";
    if(team==1){
      this.info.players1.push(p);
    }else{
      this.info.players2.push(p);
    }
  }

  deletePlayer(player:any,team:any){

  let players=[];

    if(team==1){
      players=this.info.players1;
    } else {
      players=this.info.players2;
    }
   
    for (let i=0;i<players.length;i++){
      if(players[i]==player){
        players.splice(i,1);
        return;
      }
    }

  }

  getTemplates(){
    AppComponent.httpClient.get(AppComponent.base_url+"/gettemplates").subscribe((result:any)=>{
      this.templates=result;
      
      
    })
    
  }

  setTemplate(template:any,param:any=null){
    AppComponent.settings.defaultTemplate=template;
    AppComponent.settings.defaultParam=param;
    AppComponent.saveConfig(()=>{
      this.getTemplates();
    });
  }

  


  openModalDownloadImgs(players:any,id_team:any){
    const dialogRef = this.modalDownloadImgs.open(ModalDownloadPlayerImgs, {
      data: {players: players,id_team:id_team},
    });

    dialogRef.afterClosed().subscribe(result => {
      if(result!="cancel"){
        
        //AppComponent.saveConfig();
      
      }
      
    });
  }

  onFileUploadHandle(event:any){

    let file = event.target.files[0];

    // Create form data
    const formData = new FormData(); 
        
   
    // Store form name as "file" with file data
    formData.append("file", file, file.name);
    formData.append("filename", this.id_player_selected+".png");
    formData.append("directory", this.directory_selected);
    
      
    // Make http post request over api
    // with formData as req
    return AppComponent.httpClient.post(AppComponent.base_url+"/uploadImg", formData).subscribe((result:any)=>{
      if(result.status){
        this._snackBar.open("File caricato correttamente","ok",{duration:1000});
      }else{
        this._snackBar.open("Errore durante il caricamento del file","ok",{duration:1000});
      }
      
    })
  }
  
}


export interface ModalDownloadPlayerImgsData {
  players: any;
  id_team:any;
  
}


@Component({
  selector: 'downloadplayerimgs',
  templateUrl: 'downloadplayerimgs.html',
})

export class ModalDownloadPlayerImgs {
  idplayerlist="";
  
  constructor(
    public dialogRef: MatDialogRef<ModalDownloadPlayerImgs>,
    @Inject(MAT_DIALOG_DATA) public data: ModalDownloadPlayerImgsData
    ) {

      let id=[];
      for(let p of this.data.players){
        id.push(p.PlayerID);
      }

      this.idplayerlist=id.join(",");

    }

   

  save(): void {

    this.downloadPlayersImgs();
    
    this.dialogRef.close("success");
  }

  downloadPlayersImgs(){
    const formData = new FormData(); 
    formData.append("directory",AppComponent.settings.defaultTemplate);
    formData.append("idplayerlist",this.idplayerlist);
    formData.append("id_team",this.data.id_team);
    
    AppComponent.httpClient.post(AppComponent.base_url+"/downloadPlayersImgs",formData).subscribe((result:any)=>{
      
    });
    
    
  }
  close():void{
    this.dialogRef.close("cancel");
  }

  
}
