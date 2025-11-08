import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations'; 
import { FlexLayoutModule } from '@angular/flex-layout';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DashboardComponent, ModalDownloadPlayerImgs } from './dashboard/dashboard.component';
import { LogsComponent } from './logs/logs.component';
import {  SettingsComponent } from './settings/settings.component';

import { AngularEditorModule } from '@kolkov/angular-editor';

import { MatToolbarModule } from '@angular/material/toolbar'; 
import { MatIconModule } from '@angular/material/icon'; 
import { MatTableModule } from '@angular/material/table'; 
import { MatCardModule} from '@angular/material/card'; 
import { MatButtonModule } from '@angular/material/button'; 
import { MatFormFieldModule } from '@angular/material/form-field'; 
import { MatInputModule } from '@angular/material/input';
import { MatSidenavModule} from '@angular/material/sidenav';
import { MatListModule} from '@angular/material/list';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSliderModule } from '@angular/material/slider';
import { MatChipsModule } from '@angular/material/chips';
import { MatRadioModule } from '@angular/material/radio';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import {MatGridListModule} from '@angular/material/grid-list'; 
import {MatTabsModule} from '@angular/material/tabs'; 
import {MatTreeModule} from '@angular/material/tree';
import {MatTooltipModule} from '@angular/material/tooltip';
import { PlayersComponent } from './players/players.component'; 
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {ModalPage, TemplatesComponent } from './templates/templates.component';
//import { MobileControllerComponent } from './mobile-controller/mobile-controller.component'; 

import { BottomNavModule } from 'ngx-bottom-nav';
import { MobileControllerModule } from './mobile-controller/mobile-controller.module';

@NgModule({
  declarations: [
    AppComponent,
    SettingsComponent,
    ModalPage,
    DashboardComponent,
    ModalDownloadPlayerImgs,
    LogsComponent,
    PlayersComponent,
    TemplatesComponent,
    //MobileControllerComponent,
    
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    FormsModule,
    CommonModule,
    FlexLayoutModule,
    MatToolbarModule,
    MatIconModule,
    MatTableModule,
    MatCardModule,
    MatFormFieldModule,
    MatButtonModule,
    MatInputModule,
    MatListModule,
    MatSidenavModule,
    HttpClientModule,
    MatSnackBarModule,
    MatSlideToggleModule,
    MatSliderModule,
    MatChipsModule,
    MatRadioModule,
    MatExpansionModule,
    MatDialogModule,
    MatDatepickerModule,
    MatGridListModule,
    MatNativeDateModule,
    MatTabsModule,
    MatTooltipModule,
    MatTreeModule,
    AngularEditorModule,
    MatButtonToggleModule,
    BottomNavModule,
    MobileControllerModule
    
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
