import { Component, OnInit } from '@angular/core';
import { AppComponent } from '../app.component';

@Component({
  selector: 'app-logs',
  templateUrl: './logs.component.html',
  styleUrls: ['./logs.component.css']
})
export class LogsComponent implements OnInit {

  logs:any=[];

  panelOpenState = false;
  
  constructor() { }

  ngOnInit(): void {
    this.getLogs();
  }
  

  getLogs(){
    AppComponent.httpClient.get(AppComponent.base_url+"/getlogs").subscribe((result:any)=>{
      for(let l of result){
        let log:any={};
        log.file=l;
        log.details=[];
        this.logs.push(log);
      }
      
    });
  }

  getLog(log:any){
    AppComponent.httpClient.get(AppComponent.base_url+"/getlog?file="+log['file'],{responseType:'text'}).subscribe((result:any)=>{
      log['details']=result.split("#");
    });
  }

}
