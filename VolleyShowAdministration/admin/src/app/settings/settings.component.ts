import { Component, ElementRef, Inject, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AppComponent } from '../app.component';



@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})



export class SettingsComponent implements OnInit {
  isEscEnabled=true;
  disabledApply=false;


  get settings(){
    return AppComponent.settings;
  }



  constructor(
    private _snackBar: MatSnackBar,
    ) { }

  ngOnInit(): void {
    
  }

  saveConfig(){
    this.disabledApply=true;
    this._snackBar.open("Salvataggio in corso ...","",{duration:1000});
    AppComponent.saveConfig(()=>{
      this._snackBar.open("Salvato","ok",{duration:1000});
      this.disabledApply=false;
    });

  }



}
