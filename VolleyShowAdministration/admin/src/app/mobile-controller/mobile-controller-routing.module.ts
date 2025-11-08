import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { MobileControllerComponent } from './mobile-controller.component';
import { RemoteControllerComponent } from './remote-controller/remote-controller.component';
import { TeamsComponent } from './teams/teams.component';
import { MatchSettingsComponent } from './match-settings/match-settings.component';
import { PlayerDetailComponent } from './player-detail/player-detail.component';

const routes: Routes = [
  { 
    path: 'mobile', component: MobileControllerComponent,
    children: [
      { path: 'remote-controller', component: RemoteControllerComponent },
      { path: 'teams', component: TeamsComponent },
      {
        path: 'teams/:action',
        component: TeamsComponent},
      {
        path: 'match-settings',
        component: MatchSettingsComponent
      },
      {
        path: 'match-settings/:expandedPanel',
        component: MatchSettingsComponent},
      { path: 'player-detail', component: PlayerDetailComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class MobileControllerRoutingModule { }
