import { NgModule, isDevMode } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LogsComponent } from './logs/logs.component';
import { PlayersComponent } from './players/players.component';
import { SettingsComponent } from './settings/settings.component';
import { TemplatesComponent } from './templates/templates.component';
import { MobileControllerComponent } from './mobile-controller/mobile-controller.component';
import { MobileControllerModule } from './mobile-controller/mobile-controller.module';
import { AppComponent } from './app.component';

const routes: Routes = [
  {path:"dashboard",component:DashboardComponent},
  {path:"logs",component:LogsComponent},
  {path:"settings",component:SettingsComponent},
  {path:"templates",component:TemplatesComponent},
  {path:"players",component:PlayersComponent},
  {path:"mobile",component:MobileControllerComponent}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { 
  constructor(){
    if(isDevMode()){
      AppComponent.base_url="http://192.168.88.7/volleyshow"; //Nel caso di avvio in modalità debug per server locale
      AppComponent.base_url="http://localhost:8888/volleyshow";
    }
  }
}
