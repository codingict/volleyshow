const VHApp= require('../vhapp.js')
// var net = require('net'); //CHECK: Removed in merge
const express = require('express')
const fs =require ('fs')
var path = require('path');
var fs_Extra = require('fs-extra');
//const { exec } = require("child_process"); //CHECK: Removed in merge
//const { file } = require('jszip'); //CHECK: Removed in merge
//const VH = require('../../volleyhub.js') //CHECK: Removed in merge
const extract = require('extract-zip')
const https = require('https');
//const { dir } = require('console'); //CHECK: Removed in merge
//var downloadFileSync = require('download-file-sync'); //CHECK: Removed in merge

const axios = require('axios');

// This will be used as database instead of the CSVs
const database = require('./data/competitions-teams-players.json'); //TODO: Understand if we should get rid of the CSVs

class VolleyShowApp extends VHApp {
    config={};
    match={};
    templateConfig={};
    dataVolleyData={};
    
    playerDB=[]; //TODO: Understand if get rid of this
    teamDB=[]; //TODO: Understand if get rid of this
    playerMap = new Map();
    teamMap = new Map();
    playerTeamMap = new Map();

    rotationsTypeList="rotations";
    override={}; //CHECK: Added in merge
    async init(){

        super.init();
        
        const self=this;
        //inizializza il webserver

        var isUnixHiddenPath = function (path) {
            return (/(^|\/)\.[^\/\.]/g).test(path);
        };

        var walk = function(dir, done) {
            var results = [];

            fs.readdir(dir, function(err, list) {
              if (err) return console(err);
              if(list.length==0) 
                return done(null,results);
              var i = 0;
              (function next() {
                var file = list[i++];
                if (!file) return done(null, results);
                file = path.resolve(dir, file);
                fs.stat(file, function(err, stat) {
                  if (stat && stat.isDirectory()) {
                    let item={
                        "name":path.basename(file),
                        "path":file,
                        "childs":[],
                        "directory":path.basename(file),
                        "isDirectory":true
                    };
                    walk(file, function(err, res) {
                        if(res.length>0)
                            item.childs=res;
                        results.push(item);
                      //results = results.concat(res);
                      next();
                    });
                  } else {
                    if(!isUnixHiddenPath(file)){
                        let item={
                            "name":path.basename(file),
                            "path":file,
                            "childs":[],
                            "isDirectory":false,
                            "extension":path.extname(file),
                            "size":stat.size
                        };
                        results.push(item);
                    }
                    
                    next();
                  }

                    

                });
              })();
            });
          };
        
        this.playerDB=this.getPlayerDB(); //TODO: Understand if get rid of this
        this.teamDB=this.getTeamDB();//TODO: Understand if get rid of this
        await this.loadDataAndCreateMaps();
        this.debug(" Players and Team DataBase Loaded");
        this.webserver.use("/volleyshow/",express.static(__dirname+"/admin/"));
        this.webserver.get("/volleyshow/", (req, res) => {
            this.debug('*** Request for /volleyshow');
            res.sendFile(__dirname + "/admin/index.html");
        });

        this.webserver.use("/volleyshow/scoreboard/current",express.static(__dirname+"/scoreboard/current/"));
        this.webserver.use("/volleyshow/scoreboard/js",express.static(__dirname+"/scoreboard/js"));
        this.webserver.use("/volleyshow/scoreboard/img",express.static(__dirname+"/scoreboard/img"));

        this.webserver.get("/volleyshow/scoreboard", (req, res) => {
            this.debug('*** Request for /volleyshow/scoreboard');
            res.sendFile(__dirname + "/scoreboard/current/index.html"); 
        });

        // Middleware to parse JSON requests
        this.webserver.use(express.json()); //TODO: make sure is not impacting previous endpoints


        this.webserver.get('/volleyshow/getinfo',(req,res)=>{
           
            let result={ //CHECK: Added in merge
            //res.send( //CHECK: Removed in merge
            //    { //CHECK: Removed in merge
                    "is_receiving":self.match.is_receiving,
                    "time": Date.now(),
                    "teamname1":self.match.teamname1,
                    "teamname2":self.match.teamname2,
                    "teamcolor1":self.match.teamcolor1,
                    "teamcolor2":self.match.teamcolor2,
                    "teamcode1":self.match.teamcode1,
                    "teamcode2":self.match.teamcode2,
                    "teamid1":self.match.teamid1,
                    "teamid2":self.match.teamid2,
                    "set":self.match.set,
                    "sets":self.match.sets,
                    "score1":self.match.score1,
                    "score2":self.match.score2,
                    "sub1":self.match.sub1,
                    "sub2":self.match.sub2,
                    "vc1":self.match.vc1,
                    "vc2":self.match.vc2,
                    "set1":self.match.set1,
                    "set2":self.match.set2,
                    "timeout1":self.match.timeout1,
                    "timeout2":self.match.timeout2,
                    "players1":self.match.players1,
                    "players2":self.match.players2,
                    //"sublist1":self.match.sublist1, //TODO: corretto subList in sublist, capire se OK
                    //"sublist2":self.match.sublist2, //TODO: corretto subList in sublist, capire se OK
                    "subList1":self.match.subList1, //CHECK: Added in merge
                    "subList2":self.match.subList2, //CHECK: Added in merge
                    "countdowntime":self.match.countdownTime,
                    "event":self.match.event,
                    "coacha1":self.match.coacha1,
                    "coachb1":self.match.coachb1,
                    "coachc1":self.match.coachc1,
                    "coacha2":self.match.coacha2,
                    "coachb2":self.match.coachb2,
                    "coachc2":self.match.coachc2,
                    "serveHome":self.match.serveHome,
                    "positions1":self.match.positions1,
                    "positions2":self.match.positions2,
                    "lineup1":self.match.lineup1,
                    "lineup2":self.match.lineup2,
                    "rotationsTypeList":self.match.rotationsTypeList,
                    "vcresult":self.match.vcresult,
                    "vcdescription":self.match.vcdescription,
                    "eventsParameters":self.match.eventsParameters,
                    "teamLegaId1":self.match.teamLegaId1,
                    "teamLegaId2":self.match.teamLegaId2
                    
                }; //CHECK: Added in merge from here vvvv
                if(this.override!={}){
                    //verifica se è presente un override
                    const keys=Object.keys(this.override);
                    for(let k of keys){
                        if(this.override[k]!=null && this.override[k]!=undefined){
                            //this.debug("Overridden: " + k);
                            result[k]=this.override[k];
                        }
                    }
                }
    
                res.send(
                    result
                )
            }
        ); //CHECK: Added in merge to here ^^^^

        this.webserver.get("/volleyshow/getconfig",(req,res)=>{
            res.sendFile(__dirname+"/config.json");  
        });

        this.webserver.get("/volleyshow/saveconfig",(req,res)=>{
            var c = req.query.config;
            let base64data = Buffer.from(c, 'base64').toString('ascii');
            self.config=JSON.parse(base64data);
            self.saveConfig(()=>{
                self.loadConfig();
                res.send("{\"result\":\"true\"}");
            });

            this.debug("Setting source: " + this.config.settings.source)
            this.setSource(this.config.settings.source);
        });

        /**
         * Get template config for specified template
         */
        this.webserver.get("/volleyshow/getTemplateConfig", (req, res) => {
            // Define the directory where your JSON template files are stored
            const templatesDirectory = path.join(__dirname, 'scoreboard'); //TODO: Check if better to be added as global variable

            // Check if the templateName parameter is present in the query string
            const templateName = req.query.templateName;

            if (!templateName) {
                // If templateName is missing, send a 400 Bad Request response
                return res.status(400).json({
                    error: 'Missing templateName parameter'
                });
            }

            // Construct the path to the JSON file based on the templateName
            const filePath = path.join(templatesDirectory, `${templateName}/template-config.json`);

            // Serve the JSON file if it exists, or send a 404 Not Found response
            res.sendFile(filePath, (err) => {
                if (err) {
                    return res.status(404).json({
                        error: 'Template configuration not found'
                    });
                }
            });
        });

        /**
         * Set template config for specified template
         */
        this.webserver.post("/volleyshow/saveTemplateConfig", async (req,res)=>{
            // Check if the templateName parameter is present in the query string
            const templateName = req.query.templateName;
            // Define the path to the templateConfig.json file
            const templateConfigPath = path.join(__dirname, 'scoreboard', templateName ,'template-config.json');

            try {
                // Read the existing templateConfig.json file if it exists
                let existingConfig = {};

                const existingConfigData = await fs.readFile(templateConfigPath, async (e, d) => {
                    if(e) return res.status(404).json({ error: 'Template configuration not found' });
                    
                    existingConfig = JSON.parse(d);

                    // Merge the existing configuration with the received JSON parameter
                    const updatedConfig = {
                        ...existingConfig,
                        ...req.body
                    };

                    // Write the updated configuration back to templateConfig.json
                    await fs.writeFileSync(templateConfigPath, JSON.stringify(updatedConfig));
                    // fs.writeFileSync(__dirname+'/apps/'+this.name+'/config.json',JSON.stringify(this.config));

                    res.json({
                        success: true,
                        message: 'Template configuration updated'
                    });
                });

            } catch (err) {
                console.error(err);
                res.status(500).json({
                    error: 'Something went wrong'
                });
            }

        });


        this.webserver.get("/volleyshow/setvalue",(req,res)=>{
            var c = req.query.value;
            let base64data = Buffer.from(c, 'base64').toString('ascii');
            let value=JSON.parse(base64data);
            // self.match.is_receiving=true;//CHECK: Added in merge, secondo me non deve essere true sempre
            self.match.teamid1=value.teamid1;//CHECK: Added in merge
            self.match.teamid2=value.teamid2;//CHECK: Added in merge
            self.match.teamname1=value.teamname1;
            self.match.teamname2=value.teamname2;
            self.match.event=parseInt(value.event);
            self.match.countdownTime=parseInt(value.countdowntime);
            self.match.score1=value.score1;
            self.match.score2=value.score2;
            self.match.set1=value.set1;
            self.match.set2=value.set2;
            self.match.sub1=value.sub1;
            self.match.sub2=value.sub2;
            self.match.subList1=value.subList1; //TODO: corretto subList in sublist, capire se OK
            self.match.subList2=value.subList2; //TODO: corretto subList in sublist, capire se OK
            
            self.match.timeout1=value.timeout1;
            self.match.timeout2=value.timeout2;
            self.match.vc1=value.vc1;
            self.match.vc2=value.vc2;
            self.match.players1=value.players1;
            self.match.players2=value.players2;

            //TODO: Capire se questi valori aggiunti sono ok
            self.match.teamcolor1 = value.teamcolor1;
            self.match.teamcolor2 = value.teamcolor2;
            self.match.vcdescription = value.vcdescription;
            self.match.vcresult = value.vcresult;
            self.match.sets = value.sets;
            self.match.set = value.set;
            self.match.serveHome = value.serveHome;
            self.match.eventsParameters = value.eventsParameters;
            self.match.teamLegaId1 = value.teamLegaId1;
            self.match.teamLegaId2 = value.teamLegaId2;
            
            /*
            self.match = value;
            self.match.event=parseInt(value.event);
            self.match.countdownTime=parseInt(value.countdowntime);
            */

            if(value.override){ //CHECK: Added in merge
                //self.override=value.override;//CHECK: Added in merge
                //this.override = value.override;
                
                const updates = value.override;

                for (const key in updates) {
                    if (updates.hasOwnProperty(key)) {
                        self.override[key] = updates[key];
                        if(self.override[key] == ""){
                            delete self.override[key];
                        }
                    }
                }

            }

            //TODO: Make the endpoint respond with a consistent status, at the moment I've put only true
            res.send("{\"result\":\"true\"}");
        });

        this.webserver.post("/volleyshow/setOverrides",(req,res)=>{
            try {
                const updates = req.body;

                if (typeof updates !== 'object' || Array.isArray(updates)) {
                    return res.status(400).send("Error: Invalid input format");
                }

                for (const key in updates) {
                    if (updates.hasOwnProperty(key)) {
                        self.override[key] = updates[key];
                        if(self.override[key] == ""){
                            delete self.override[key];
                        }
                    }
                }

                res.status(200).send(self.override);
                
            } catch (error) {
                res.status(500).send("Error: " + error);
            }
        });

        this.webserver.get("/volleyshow/getOverrides",(req,res)=>{
            res.send(self.override)
        });

        this.webserver.get("/volleyshow/setsource",(req,res)=>{
            self.source = req.query.source;
            self.setSource(self.source);
        });

        this.webserver.get("/volleyshow/getfiles",(req,res)=>{
            let directory=req.query.directory;
            
            walk(__dirname+"/scoreboard/"+directory, function(err, results) {
                if (err) throw err;

                let item={
                    "name":"Root",
                    "directory":"",
                    "isDirectory":true,
                    "path":__dirname+"/scoreboard/"+directory,
                    "childs":results
                }

                res.send(JSON.stringify([item]));
              });


            
        })

        this.webserver.get("/volleyshow/getTemplates",(req,res)=>{
            fs.readdir(__dirname+"/scoreboard/",'utf8',(err,files)=>{
                let templates=[];
                
                for(let f of files){
                    var stats = fs.statSync(__dirname+"/scoreboard/"+f);
                    if(stats.isDirectory() && f!="js" && f!="current"){
                        
                        if(fs.existsSync(__dirname+"/scoreboard/"+f+"/template.json")){
                            var template_file = fs.statSync(__dirname+"/scoreboard/"+f+"/template.json");
                        
                            if(template_file.isFile()){
                                let rawdata = fs.readFileSync(__dirname+"/scoreboard/"+f+"/template.json");
                                let template = JSON.parse(rawdata);
                                if(this.config.settings.defaultTemplate==f){
                                    template['default']=true;
                                }else{
                                    template['default']=false;
                                }
                                template['directory']=f;
                                templates.push(template)
                            }
                        }
 
                        //dirs.push(templates);
                    }
                        
                }
                
                res.send(JSON.stringify(templates));
            })
        });

        this.webserver.post("/volleyshow/saveTemplate",(req,res)=>{
            const template=req.body.template;
            
            //leggi il file template
            const json=JSON.parse(template);
            

            fs.writeFileSync(__dirname+"/scoreboard/"+json.directory+"/template.json",template);
            res.send("{\"result\":\"true\"}");
            
        });
        
        this.webserver.get("/volleyshow/createDirectory",(req,res)=>{
            const path=req.query.path;

            fs.mkdir(path,(err)=>{

                if(err){
                    res.send("{\"result\":\"false\"}");
                }else{
                    res.send("{\"result\":\"true\"}");
                }
                
            });
            
            
        });

        this.webserver.get("/volleyshow/removeDirectory",(req,res)=>{
            const path=req.query.path;
            fs.rmSync(path, { recursive: true, force: true });
            res.send("{\"result\":\"true\"}");
            
        });

        this.webserver.get("/volleyshow/getpage",(req,res)=>{

            const file=req.query.file;

            //res.sendFile(__dirname+"/scoreboard/"+this.config.settings.defaultTemplate+"/"+file);
            res.sendFile(file);
        })

        this.webserver.post("/volleyshow/setpage",(req,res)=>{
            const file=req.body.file;
            fs.writeFileSync(file,req.body.page);
            res.send("{\"result\":\"true\"}");
            
            // VH.reloadBrowser(); //CHECK: Removed in merge
            self.VH.reloadBrowser(); //CHECK: Added in merge
        });
        
        //CHECK: Added in merge
        this.webserver.get("/volleyshow/reloadbrowser",(req,res)=>{
          
            self.VH.reloadBrowser();
            res.send("{\"result\":\"true\"}");
        });
        this.webserver.post('/volleyshow/upload', async (req, res) => {
    
            try {
                if(!req.files) {
                    res.send({
                        status: false,
                        message: 'No file uploaded'
                    });
                } else {
                    
                    
                    
                    //Use the name of the input field (i.e. "avatar") to retrieve the uploaded file
                    let file = req.files.file;
                    let base_path=req.body.basepath+"/";
                    let directory=req.body.directory;

                    if(!base_path){
                        base_path=__dirname+"/scoreboard/" +this.config.settings.defaultTemplate+"/";
                    }
                    
                    //Use the mv() method to place the file in upload directory (i.e. "uploads")
                    const filedest=base_path+ file.name;
                    
                    file.mv(filedest,(err)=>{
                        res.send({
                            status: true,
                            message: 'File is uploaded',
                            data: {
                                name: file.name,
                                mimetype: file.mimetype,
                                size: file.size
                            }
                            
                        });


                        
            
                    });
                    
                    
                }
            } catch (err) {
                res.status(500).send(err);
            }
        });

        this.webserver.post('/volleyshow/uploadImg', async (req, res) => {
    
            try {
                if(!req.files) {
                    res.send({
                        status: false,
                        message: 'No file uploaded'
                    });
                } else {
                    
                    
                    
                    //Use the name of the input field (i.e. "avatar") to retrieve the uploaded file
                    let file = req.files.file;
                    let filename=req.body.filename;
                    let directory=req.body.directory;

                    let base_path=__dirname+"/scoreboard/img/";

                    if(!fs.existsSync(base_path)){
                        fs.mkdirSync(base_path);
                    }
                    base_path=base_path+directory;
                    if(!fs.existsSync(base_path)){
                        fs.mkdirSync(base_path);
                    }

                                        
                    //Use the mv() method to place the file in upload directory (i.e. "uploads")
                    const filedest=base_path+"/"+filename;
                    
                    file.mv(filedest,(err)=>{
                        res.send({
                            status: true,
                            message: 'File is uploaded',
                            data: {
                                name: file.name,
                                mimetype: file.mimetype,
                                size: file.size
                            }
                            
                        });


                        
            
                    });
                    
                    
                }
            } catch (err) {
                res.status(500).send(err);
            }
        });

        this.webserver.get('/volleyshow/addTemplate',(req,res)=>{
            const directory=req.query.directory;
            //crea la directory del nuovo scoreboard
            const path=__dirname+"/scoreboard/"+directory;
            fs.mkdirSync(path);

            //crea il file manifest
            let manifest={
                "name":directory,
                "description":"",
                "icon":"",
                "default":false,
                "directory":directory};
            
            fs.writeFileSync(path+"/template.json",JSON.stringify(manifest));
            res.send("{\"result\":\"true\"}");
            
        });

        this.webserver.get("/volleyshow/removeTemplate",(req,res)=>{
            const directory=req.query.directory;
            const path=__dirname+"/scoreboard/"+directory;
            fs.rmSync(path, { recursive: true, force: true });
            res.send("{\"result\":\"true\"}");
            
        });

        this.webserver.get('/volleyshow/delete',(req,res)=>{
            const filename=req.query.file;
            fs.unlink(filename,()=>{
                res.send("{\"result\":\"true\"}");
            });
            
        })

        this.webserver.get('/volleyshow/newFile',(req,res)=>{
            const filename=req.query.file;
            const directory=req.query.directory;

            const path=__dirname+"/scoreboard/"+directory+"/"+filename;

            fs.writeFileSync(path,"");
            res.send("{\"result\":\"true\"}");
            
        })
        
        this.webserver.get('/volleyshow/unzip',(req,res)=>{
            const filename=req.query.file;
            
            const basepath=path.dirname(filename);
            try{
                extractZip(filename,basepath,false);
                res.send("{\"result\":\"true\"}");
            }catch{
                res.send("{\"result\":\"false\"}");
            }
            
            
        })

        this.webserver.get('/volleyshow/getPlayers',(req,res)=>{
            const file_content=fs.readFileSync(__dirname+"/scoreboard/players.csv");
            const rows=file_content.toString();

            res.send(rows);
            
            
            
        })

        this.webserver.post('/volleyshow/setPlayers',(req,res)=>{

            const csv=req.body.players;
            
            fs.writeFileSync(__dirname+"/scoreboard/players.csv",csv);

            this.playerDB=this.getPlayerDB();

            res.send("{\"result\":\"true\"}");
            
            
            
        })

        this.webserver.post('/volleyshow/downloadPlayersImgs',(req,res)=>{
            const id_team=req.body.id_team;
            const idplayerlist=req.body.idplayerlist;
            
            this.downloadAllPlayers(idplayerlist.split(','),id_team);
            
            
            res.send("{\"result\":\"true\"}");

        });

        /**
         * GET endpoint to get json representation of competitions, teams and players
         * At the moment, this json is generated by local script
         * TODO: Chek with dev team how to generate the json with a service
         */
        this.webserver.get('/volleyshow/getCompetitionsTeamsPlayers', (req, res) => {
            try {
                const filePath = path.join(__dirname, 'data', 'competitions-teams-players.json');
                res.sendFile(filePath);
            } catch (err) {
                console.error(err);
                res.status(500).json({
                    error: 'Something went wrong'
                });
            }
        });

        /**
         * This endpoint accept as parameters "type" that can be 'player' or  'teamLogo', an "id" and "registry" that can be 'fipav' or 'lega'.
         * If the registry is fipav, the logic will have to map the received id into another using a mapping array.
         * Once done that, the logic will understand if we already downloaded to our 'img' folder the needed image from the Lega API. 
         *  If yes, the endpoint will return that image. 
         *  If not, the logic will download the needed image to our 'img' folder, and then return it as response of the endpoint.
         * 
         * @param type
         * @param id
         * @param registry
         * @param onlyDownload
         */
        this.webserver.get('/volleyshow/getImage', async (req, res) => {
            const imgFolderPath = path.join(__dirname, "scoreboard", "img", "getImage", "teams-players");
            const fallbackSvgPath = path.join(__dirname, "scoreboard", "img", "getImage", "fallbacks");
            const baseUrl_logo = "https://www.legavolley.it/GetLogo.aspx?Field=LogoWeb&maxWidth=400&Proc=LogoSquadra&Web=1&Char=False&Key=";
            const baseUrl_player = "https://www.legavolley.it/Foto.aspx?Key={player_id}&sqid={team_id}&heightImg=400";

            try {
                
                var { type, id, registry, onlyDownload = false } = req.query;
                onlyDownload = (req.query.onlyDownload == 'true')? true : false;

                this.debug(type + " - " + id + " - " + registry + " - " + onlyDownload);

                // Function to return fallbac images
                const fallback = (status = 200) => {
                    const fallbackFile = (type === 'player') ? "player-blank.svg" : "team-logo-blank.svg";
                    const fallbackFilePath = path.join(fallbackSvgPath, fallbackFile);
            
                    res.status(status).sendFile(fallbackFilePath, err => {
                        if (err) {
                            console.error("Error sending fallback image:", err);
                            res.status(500).send("Internal Server Error");
                        }
                    });
                };

                // Check input parameters
                if (!['player', 'teamLogo'].includes(type)) {
                    return res.status(400).send("Invalid parameters");
                }

                // Check if id or registry is missing or undefined and fallback
                if (!id || !registry || id === 'undefined' || registry === 'undefined') {
                    return fallback();
                }
        
                // Try to make the id mapping in case of fipav
                let legaId = id;
                if (registry === 'fipav') {
                    legaId = (type === 'player')? this.fipavIdToLegaId('player', id) : this.fipavIdToLegaId('team', id);
                    
                    if (!legaId) {
                        return fallback(404);
                    }
                }

                // Try to get the current player's team id to satisfy Lega API. If not found, fallback
                let sqid = (type === 'player') ? this.playerTeamMap.get(legaId) : false;
                if((type === 'player') && !sqid){
                    return fallback();
                }
        
                const imageName = `${type}_${legaId}.jpg`;
                const imgPath = path.join(imgFolderPath, imageName);
                const urlImage = (type == 'teamLogo') ? baseUrl_logo + legaId : baseUrl_player.replace(/\{team_id\}/g, sqid).replace(/\{player_id\}/g, legaId);

                this.debug(urlImage);

                // If onlyDownload the endpoint will not respond with an image
                if (onlyDownload) {
                    try {
                        const response = await axios.get(urlImage, {
                            responseType: 'arraybuffer'
                        });
                        fs.writeFileSync(imgPath, response.data);
                        return res.send("Image successfully downloaded");
                    } catch (downloadError) {
                        console.error("Error downloading image:", downloadError);
                        return res.status(500).send("Error downloading image");
                    }
                }

                // If !onlyDownload the endpoint will respond with an image
                if (fs.existsSync(imgPath)) {
                    return res.sendFile(imgPath);
                } else {
                    const response = await axios.get(urlImage, { responseType: 'arraybuffer' });
                    fs.writeFileSync(imgPath, response.data);
                    res.set('Content-Type', 'image/jpeg');
                    res.send(response.data);
                }
                
            } catch (error) {
                console.error("Error fetching image:", error);
                res.status(500).send("Internal Server Error");
            }

        });

        /**
         * GET endpoint to retrieve data from DataVolleyConnector
         */
        this.webserver.get('/volleyshow/getDataVolleyData', (req, res) => {
            try {
                res.send(this.getDataFromDataVolleyConnector());
            } catch (err) {
                console.error(err);
                res.status(500).json({
                    error: 'Something went wrong'
                });
            }
        });

        const extractZip = (file, destination, deleteSource) => {
            extract(file, { dir: destination }, (err) => {
              if (!err) {
                if (deleteSource) fs.unlinkSync(file);
                nestedExtract(destination, extractZip);
              } else {
                console.error(err);
              }
            });
          };
          
          const nestedExtract = (dir, zipExtractor) => {
            fs.readdirSync(dir).forEach((file) => {
              if (fs.statSync(path.join(dir, file)).isFile()) {
                if (path.extname(file) === '.zip') {
                  // deleteSource = true to avoid infinite loops caused by extracting same file
                  zipExtractor(path.join(dir, file), dir, true);
                }
              } else {
                nestedExtract(path.join(dir, file), zipExtractor);
              }
            });
          };


        this.setSource(this.config.settings.source);
        this.VH.reloadBrowser();//CHECK: Added in merge
        
        
    }

    setSource(sourcename){
        this.stopAutoUpdate();
        this.source=sourcename;
        if(this.intervalSource){
            this.debug("Clearing interval source")
            clearInterval(this.intervalSource)
        }
           
        if(sourcename=="escoresheetconnector"){
            this.debug("Start get data from ESC")
            this.getDataFromeScoresheetConnector();
        }
    }

    getDataFromeScoresheetConnector(){
        let esconnector=null;
        //prendi l'app escoresheet
        //for(let a of VH.apps){//CHECK: Removed in merge
        for(let a of this.VH.apps){ //CHECK: Added in merge
        //for(let a of this.configapp.apps){
            if(a.constructor.name=="eScoresheetConnectorApp"){
                
                esconnector=a;

                this.debug("Enable source from eScoresheetConnector");
                
                this.intervalSource=setInterval(()=>{
                    this.debug("Interval - Getting data from ESC");
                    if(esconnector){
                        self.match=esconnector.match;

                        //aggiorna i parametri del plugin
                        self.matchid=self.match.matchid;
                        self.set=self.match.set;
                        self.homepoint=self.match.score1;
                        self.guestpoint=self.match.score2;
                        
                        

                    }
                    
                },500);



                
                break;
            }
        }

        if(esconnector==null){
            this.debug("No Escoresheet Plugin Found!!!");
            this.getDataFromeScoresheetConnector();
        }
        const self=this;
        
        

    }

    /**
     * Get data from DataVolley Connector
     */
    getDataFromDataVolleyConnector() {
        let connector = null;
        for (let a of this.VH.apps) {
            if (a.constructor.name == "DVLegaConnectorApp") {
                connector = a;
                this.debug("Enable source from DVLegaConnector");
                if (connector) {
                    this.dataVolleyData = connector.data;
                    return this.dataVolleyData;
                }
            }
        }

        if (connector == null) {
            this.debug("No DVLegaConnector Plugin Found");
        }
        return false;
    }

    
    stopAutoUpdate(){
        if(this.intervalSource)
            clearInterval(this.intervalSource);
    }
    
    loadConfig(){
        super.loadConfig();
        if(fs.existsSync(__dirname + "/scoreboard/current")){
            fs.rmSync(__dirname + "/scoreboard/current", { recursive: true, force: true });
            fs.mkdirSync(__dirname + "/scoreboard/current");
        }
        else
            fs.mkdirSync(__dirname + "/scoreboard/current");
        //copia tutto nella cartella current
        fs_Extra.copy(__dirname + "/scoreboard/"+this.config.settings.defaultTemplate,__dirname + "/scoreboard/current");
        /*
        this.debug('* Files to be copied from: ' + __dirname + "/scoreboard/"+this.config.settings.defaultTemplate);
        this.debug('* Files to be copied to: ' + __dirname + "/scoreboard/current");
        this.debug('* Config updated, files copied, about to reload browser');
        */

        // Given that the following relies on a linux command, be careful 
        // Try not to rely always on this
        //VH.reloadBrowser(); //CHECK: Removed in merge
        this.VH.reloadBrowser();//CHECK: Added in merge
    }

    getPlayerDB(){
        //carica l'elenco dei players
        const file_content=fs.readFileSync(__dirname+"/scoreboard/players.csv");
        const rows=file_content.toString().split('\n');
        let players=[];
        let i=0; 
        for(let row of rows){
            if(i>0){ //escludi la prima riga
                row=row.replace("\r","");
                const p=row.split(';');
                let player={};
                player.id=p[0];
                player.name=p[1];
                player.surname=p[2];
                player.id_fipav=p[3];
                players.push(player);
                
            }
            i++;

        }

        return players;
    }

    getTeamDB(){
        //carica l'elenco dei players
        const file_content=fs.readFileSync(__dirname+"/scoreboard/teams.csv");
        const rows=file_content.toString().split('\n');
        let teams=[];
        let i=0; 
        for(let row of rows){
            if(i>0){ //escludi la prima riga
                const t=row.split(',');
                let team={};
                team.name=t[0];
                team.id=t[1];
                team.id_fipav=t[2];
                
                teams.push(team);
                
            }
            i++;

        }

        return teams;
    }

    /**
     * Function that load data into maps for efficiency of search
     * The data is collected via the API and backed up in a file
     * If the API fails, the function will try to recover the backed up file
     */
    //TODO: Understand if we should get rid of getPlayerDB() and getTeamDB()
    async loadDataAndCreateMaps() {
        const API_url_staging = 'https://volleyhubservices-apiconnector.azurewebsites.net/Api/VolleyShow/CompetitionsData/VHCODING';
        const API_url = 'https://volleyhubservices-apiconnector.azurewebsites.net/Api/VolleyShow/CompetitionsData/VHCODING';
        const API_serviceUserKey = '7UCG1nyAtLwvIMvHZD8lXrT2E3xVUyIDL2lB43Q8ArjbcovzJoQ8WsA8C5SKrA4h';
        try {
            const response = await axios.get(API_url, {
                headers: {
                    'x-service-userkey': API_serviceUserKey
                }
            });

            const database = response.data;

            // Read the static JSON file for fipavId updates
            const fipavUpdates = JSON.parse(fs.readFileSync(path.join(__dirname, './data/teams-mapping.json'), 'utf8'));

            // Adapt and enrich
            for (const competition of database.competitions) {
                switch (competition.name) {
                    case "Regular Season SuperLega Credem Banca":
                        competition.name = "Superlega"
                        break;
                    case "Regular Season Serie A2 Credem Banca":
                        competition.name = "Serie A2"
                        break;
                    case "Regular Season Serie A3 Credem Banca Girone Bianco":
                        competition.name = "Serie A3 Bianco"
                        break;
                    case "Regular Season Serie A3 Credem Banca Girone Blu":
                        competition.name = "Serie A3 Blu"
                        break;

                    default:
                        break;
                }

                for (const team of competition.teams) {
                    const update = fipavUpdates.teams.find(updateTeam => updateTeam.id === team.id);
                    if (update) {
                        team.fipavId = update.fipavId;
                    }
                }
            }


            this.processDatabase(database);

            // Save the data as a backup JSON file
            fs.writeFileSync(path.join(__dirname, './data/competitions-teams-players.json'), JSON.stringify(database, null, 2));

        } catch (error) {
            this.debug('Error fetching data from API:', error);
            // Try to use the backup file
            try {
                const backupData = fs.readFileSync(path.join(__dirname, './data/competitions-teams-players.json'), 'utf8');
                const database = JSON.parse(backupData);
                this.processDatabase(database);
            } catch (backupError) {
                this.debug('Error reading backup file:', backupError);
            }
        }
    }

    processDatabase(database){

        for (const competition of database.competitions) {
            for (const team of competition.teams) {
                if (team.fipavId) {
                    this.teamMap.set(team.fipavId, team.id);
                }
        
                for (const player of team.players) {
                    if (player.fipavId) {
                        this.playerMap.set(player.fipavId, player.id);
                        this.playerTeamMap.set(player.id, team.id);
                    }
                }
            }
        }

    }

    fipavTeamID2legaTeamID(id_fivapteamid){
        let obj = this.teamDB.find(o => o.id_fipav == id_fivapteamid);
        if(obj)
            return obj.id;
        return null
    }
    fipavPlayerID2legaPlayerD(id_fivapplayerid){

        let obj = this.playerDB.find(o => o.id_fipav == id_fivapplayerid);
        if(obj)
            return obj.id;
        return null
        /*
        for(let i=0;i<this.playerDB.length;i++){
            if(this.playerDB[i].id_fipav==id_fivapplayerid){
                return this.playerDB[i].id;
            }
        }

       
        return null*/
    }

    /**
     * Gets the Fipav ID of a team or a player and returns the corresponding Lega ID
     * @param {*} type it can be 'team' or 'player'
     * @param {*} fipavId 
     * @returns 
     */
    fipavIdToLegaId(type, fipavId) {
        if (!['team', 'player'].includes(type)) {
            throw new Error('Invalid type provided');
        }
    
        let legaId;
        if (type === 'team') {
            legaId = this.teamMap.get(fipavId);
        } else {
            legaId = this.playerMap.get(fipavId);
        }
    
        return legaId || false;
    };

    
    downloadAllPlayers(idplayerlist,id_team){

        //prendi l'id_team corrispondente all'id_lega
        const id_team_lega= this.fipavTeamID2legaTeamID(id_team);

        const path_img=__dirname+"/scoreboard/img/"
        if(!fs.existsSync(path_img)){
            fs.mkdirSync(path_img);
        }

        const path_players=path_img+"players/";
        //verifica se la cartella players è stata creata
        if(!fs.existsSync(path_players)){
            fs.mkdirSync(path_players);
        }

        if(id_team_lega){
            //per ogni giocatore scarica l'immagine
            for(let id of idplayerlist){
                const id_playerlega=this.fipavPlayerID2legaPlayerD(id);
                this.downloadPlayerImg(id_playerlega,id_team_lega,path_players+id+".png");
            }
        }

        

    }

    downloadPlayerImg(id,id_team,destination){
        
        //scarica il file immagine dal sito lega
        if(id==null)
            return;
        const url=`https://www.legavolley.it/Foto.aspx?Key=${id}&sqid=${id_team}&heightImg=400`;
        console.log(url);


        this.downloadFile(url, destination)
        .then(res =>{
            
            console.log("Download Completed");
        })
        .catch(err => console.log(err));

        
        /*
        const request = https.get(url, function(response) {
            response.pipe(file);

            // after download completed close filestream
            file.on("finish", () => {
                file.close();
                console.log("Download Completed");
            });
        });*/

            
       
    }

     async downloadFile(url, fileFullPath){
        console.info('downloading file from url: '+url)
        return new Promise((resolve, reject) => {
            https.get(url, (resp) => {
    
                // chunk received from the server
                resp.on('data', (chunk) => {
                    fs.appendFileSync(fileFullPath, chunk);
                });
    
                // last chunk received, we are done
                resp.on('end', () => {
                    resolve('File downloaded and stored at: '+fileFullPath);
                });
    
            }).on("error", (err) => {
                reject(new Error(err.message))
            });
        })
    }
}






  module.exports = new VolleyShowApp();
