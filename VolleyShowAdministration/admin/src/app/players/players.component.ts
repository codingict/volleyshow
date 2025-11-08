import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AppComponent } from '../app.component';

@Component({
  selector: 'app-players',
  templateUrl: './players.component.html',
  styleUrls: ['./players.component.css']
})
export class PlayersComponent implements OnInit {

  players:any=[];
  headers:any;
  get base_url(){
    return AppComponent.base_url;
  }

  constructor(private _snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.getPlayers();
  }

  getPlayers(){
    AppComponent.httpClient.get(AppComponent.base_url+"/getPlayers",{responseType: 'text'}).subscribe((res)=>{
      
      this.players=[];
      let rows=res.split("\n");
      let i=0;
      for(let r of rows){
        let p=r.split(";");
        if(i==0){
          this.headers=p;
        }else{
          this.players.push(p);
        }
        i++;
      }
      
      
      
    })
  }

  removePlayer(index:number){
    this.players.splice(index,1);
  }

  addPlayer(){
    let empty:any=Array(this.headers.length);
    this.players.push(empty);
  }

  save(){

    let csv=this.headers.join(";");
    for(let p of this.players){
      
        csv=csv+"\n"+p.join(";");
      
    }


    const formData = new FormData(); 
    formData.append("players",csv);
   
    AppComponent.httpClient.post(AppComponent.base_url+"/setPlayers",formData).subscribe((result:any)=>{
      this._snackBar.open("Salvato","ok",{duration:1000});
      
      });
    }
    

}
