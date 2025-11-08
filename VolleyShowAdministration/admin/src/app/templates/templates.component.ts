import { NestedTreeControl } from '@angular/cdk/tree';
import { Component, ElementRef, Inject, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { AppComponent } from '../app.component';


export interface DialogData {
  page: string;
  
}

interface FileNode {
  name: string;
  path:string;
  childs?: FileNode[];
  isDirectory:boolean;
  extension:string;
  size:number;
}


@Component({
  selector: 'modalpage',
  templateUrl: 'modalpage.component.html',
})
export class ModalPage {
  constructor(
    public dialogRef: MatDialogRef<ModalPage>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
    ) {}

      editorConfig: AngularEditorConfig = {
      editable: true,
        spellcheck: false,
        height: 'auto',
        minHeight: '0',
        maxHeight: '500px',
        width: 'auto',
        minWidth: '0',
        translate: 'no',
        enableToolbar: true,
        showToolbar: true,
        placeholder: 'Enter text here...',
        defaultParagraphSeparator: '',
        defaultFontName: '',
        defaultFontSize: '',
        fonts: [
          {class: 'arial', name: 'Arial'},
          {class: 'times-new-roman', name: 'Times New Roman'},
          {class: 'calibri', name: 'Calibri'},
          {class: 'comic-sans-ms', name: 'Comic Sans MS'}
        ],
        customClasses: [
        {
          name: 'quote',
          class: 'quote',
        },
        {
          name: 'redText',
          class: 'redText'
        },
        {
          name: 'titleText',
          class: 'titleText',
          tag: 'h1',
        },
      ],
      sanitize: false,
      toolbarPosition: 'top',
      toolbarHiddenButtons: [
        ['bold', 'italic'],
        ['fontSize']
      ]
  };

  save(): void {
    console.log(this.data.page);
    this.dialogRef.close();
  }
  close():void{
    this.dialogRef.close("cancel");
  }
}

@Component({
  selector: 'app-templates',
  templateUrl: './templates.component.html',
  styleUrls: ['./templates.component.css']
})



export class TemplatesComponent implements OnInit {


  disabledApply=false;

  page:string="";

  

  files = new MatTreeNestedDataSource<FileNode>();

  treeControl = new NestedTreeControl<FileNode>(node => node.childs);
  hasChild = (_: number, node: FileNode) => node.isDirectory; // !!node.childs && node.childs.length>0;

  templates:any;
  template_selected:any;
  basepath_selected:string="";
  file_selected:string="";
  filepath_selected:string="";

  get settings(){
    return AppComponent.settings;
  }
  


  constructor(
    private _snackBar: MatSnackBar,
    public modalPage: MatDialog
    ) { }

  ngOnInit(): void {
    this.getTemplates();
  }

  getFiles(){
    if(this.template_selected!=null){
      AppComponent.httpClient.get(AppComponent.base_url+"/getfiles?directory="+this.template_selected.directory).subscribe((result:any)=>{
        this.files=result;
        
      })
    }
    
  }

  getTemplates(){
    AppComponent.httpClient.get(AppComponent.base_url+"/gettemplates").subscribe((result:any)=>{
      this.templates=result;
    })
    
  }

  selectTemplate(event:any){
    console.log(event);
    this.getFiles();
  }

  getPage(file:string): void {

    this.file_selected=file;
    this.filepath_selected=AppComponent.base_url+"/getpage?file="+file;
    AppComponent.httpClient.get(this.filepath_selected,{responseType:"text"}).subscribe((result:any)=>{
      this.page=result;

      const dialogRef = this.modalPage.open(ModalPage, {
        data: {page: this.page},
      });
  
      dialogRef.afterClosed().subscribe(result => {
        if(result!="cancel"){
          this.page = result;
        if(this.page!=undefined || this.page!=null)
          this.setPage();
        }
        
      });

    })

    
  }



  setPage(){
    const formData = new FormData(); 
    formData.append("page",this.page);
    formData.append("file",this.file_selected);
    AppComponent.httpClient.post(AppComponent.base_url+"/setpage",formData).subscribe((result:any)=>{
      this._snackBar.open("Salvato","ok",{duration:1000});
      
      });
  }

  saveTemplate(){
    console.log('ok')
    const formData = new FormData(); 
    formData.append("template",JSON.stringify(this.template_selected));
    AppComponent.httpClient.post(AppComponent.base_url+"/savetemplate",formData).subscribe((result:any)=>{
      this._snackBar.open("Salvato","ok",{duration:1000});
      
      });
  }

 
  
  onFileUploadHandle(event:any){

    let file = event.target.files[0];

    // Create form data
    const formData = new FormData(); 
        
   
    // Store form name as "file" with file data
    formData.append("file", file, file.name);
    formData.append("basepath", this.basepath_selected);
    formData.append("directory", this.template_selected.directory);
    
      
    // Make http post request over api
    // with formData as req
    return AppComponent.httpClient.post(AppComponent.base_url+"/upload", formData).subscribe((result:any)=>{
      if(result.status){
        this._snackBar.open("File caricato correttamente","ok",{duration:1000});
        this.getFiles();
      }else{
        this._snackBar.open("Errore durante il caricamento del file","ok",{duration:1000});
      }
      
    })
  }

  newFile(directory:string){
    let filename=prompt("Inserisci il nome del nuovo file");
    if(filename){
      AppComponent.httpClient.get(AppComponent.base_url+"/newFile?directory="+directory+"&file="+filename).subscribe((result)=>{
        this.getFiles();
      });
    }
  }

  addTemplate(){
    let directory=prompt("Inserisci il nome del nuovo template");
    if(directory){
      AppComponent.httpClient.get(AppComponent.base_url+"/addTemplate?directory="+directory).subscribe((result)=>{
        this.getTemplates();
      });
    }
  }


  removeTemplate(directory:string){
    if (confirm('Sei sicuro di voler eliminare il template?')){
      AppComponent.httpClient.get(AppComponent.base_url+"/removeTemplate?directory="+directory).subscribe((result)=>{
        this.getTemplates();
      });
    }
  }


  deleteFile(filename:any){
    if(confirm("Sei sicuro di voler eliminare il file?"+filename)){
        AppComponent.httpClient.get(AppComponent.base_url+"/delete?file="+filename).subscribe((result)=>{
          this._snackBar.open("File eliminato","ok",{duration:1000});
          this.getFiles();
        })
    }
  }

  removeDirectory(path:any){
    if(confirm("Sicuro di voler eliminare la direectory?\nN.B. Tutti i file contenuti saranno eliminati")){
      AppComponent.httpClient.get(AppComponent.base_url+"/removeDirectory?path="+path).subscribe((result)=>{
        this._snackBar.open("Directory eliminata","ok",{duration:1000});
        this.getFiles();
      })
    }
  }

  createDirectory(basepath:any){
    let name=prompt("Indicare il nome della cartella");
    if(name){
      AppComponent.httpClient.get(AppComponent.base_url+"/createDirectory?path="+basepath+"/"+name).subscribe((res:any)=>{
        if(res.result){
          this._snackBar.open("Directory creata","ok",{duration:1000});
          this.getFiles();
        }else{
          this._snackBar.open("Errore durante la creazione della directory","error",{duration:1000});
        }
        
      })
    }
    
  }


  unzip(zipfile:any){
    AppComponent.httpClient.get(AppComponent.base_url+"/unzip?file="+zipfile).subscribe((res:any)=>{
     
        this._snackBar.open("File decompresso","ok",{duration:1000});
        this.getFiles();
     
      
    })
  }

}

