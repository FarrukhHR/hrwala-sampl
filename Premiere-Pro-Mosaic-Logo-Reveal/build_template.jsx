// Premiere Pro Motion Graphics Template Builder: Mosaic Grid Montage Logo Reveal
// Target: Adobe After Effects 2026 -> Exports Mosaic_Logo_Reveal.aep & Mosaic_Logo_Reveal.mogrt

(function () {
    var BASE_DIR = "c:\\Users\\MST\\Documents\\GitHub\\hrwala-sampl\\Premiere-Pro-Mosaic-Logo-Reveal";
    var PLACEHOLDER_DIR = BASE_DIR + "\\placeholders";
    var AEP_PATH = BASE_DIR + "\\Mosaic_Logo_Reveal.aep";
    var MOGRT_PATH = BASE_DIR + "\\Mosaic_Logo_Reveal.mogrt";
    var LOG_PATH = BASE_DIR + "\\build_log.txt";

    var logLines = [];
    function log(msg) {
        logLines.push("[" + new Date().toTimeString().slice(0, 8) + "] " + msg);
    }
    function writeLog() {
        try {
            var f = new File(LOG_PATH);
            f.encoding = "UTF-8";
            f.open("w");
            f.write(logLines.join("\n"));
            f.close();
        } catch (e) {}
    }

    function setEase(prop, idx) {
        try {
            var easeIn = new KeyframeEase(0, 66);
            var easeOut = new KeyframeEase(0, 66);
            if (prop.propertyValueType === PropertyValueType.TwoD_SPATIAL ||
                prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL) {
                prop.setTemporalEaseAtKey(idx, [easeIn], [easeOut]);
            } else if (prop.propertyValueType === PropertyValueType.TwoD) {
                prop.setTemporalEaseAtKey(idx, [easeIn, easeIn], [easeOut, easeOut]);
            } else if (prop.propertyValueType === PropertyValueType.ThreeD) {
                prop.setTemporalEaseAtKey(idx, [easeIn, easeIn, easeIn], [easeOut, easeOut, easeOut]);
            } else {
                prop.setTemporalEaseAtKey(idx, [easeIn], [easeOut]);
            }
        } catch (e) {
            log("Ease warning on " + prop.name + ": " + e.toString());
        }
    }

    function keyProp(prop, keys, easeAll) {
        for (var i = 0; i < keys.length; i++) {
            prop.setValueAtTime(keys[i][0], keys[i][1]);
        }
        if (easeAll) {
            for (var k = 1; k <= prop.numKeys; k++) {
                setEase(prop, k);
            }
        }
    }

    function addControl(nullLayer, matchName, ctrlName, defaultVal) {
        var fx = nullLayer.property("ADBE Effect Parade").addProperty(matchName);
        fx.name = ctrlName;
        fx.property(1).setValue(defaultVal);
        return fx;
    }

    function addMaskEllipse(layer, cx, cy, rx, ry, feather) {
        var mask = layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
        var shape = new Shape();
        var k = 0.5522847498;
        shape.vertices = [
            [cx, cy - ry],
            [cx + rx, cy],
            [cx, cy + ry],
            [cx - rx, cy]
        ];
        shape.inTangents = [
            [-rx * k, 0],
            [0, -ry * k],
            [rx * k, 0],
            [0, ry * k]
        ];
        shape.outTangents = [
            [rx * k, 0],
            [0, ry * k],
            [-rx * k, 0],
            [0, -ry * k]
        ];
        shape.closed = true;
        mask.property("ADBE Mask Shape").setValue(shape);
        mask.property("ADBE Mask Feather").setValue([feather, feather]);
        return mask;
    }

    function mapPropertyToEGP(prop, comp, label) {
        try {
            if (prop.canAddToMotionGraphicsTemplate(comp)) {
                var ok = prop.addToMotionGraphicsTemplateAs(comp, label);
                log("EGP Property [" + label + "] -> " + ok);
                return ok;
            } else {
                log("EGP Property [" + label + "] CANNOT ADD");
                return false;
            }
        } catch (e) {
            log("EGP Property [" + label + "] ERR: " + e.toString());
            return false;
        }
    }

    function mapLayerToEGP(avLayer, comp, label) {
        try {
            if (avLayer.canAddToMotionGraphicsTemplate(comp)) {
                var ok = avLayer.addToMotionGraphicsTemplateAs(comp, label);
                log("EGP Media [" + label + "] -> " + ok);
                return ok;
            } else {
                log("EGP Media [" + label + "] CANNOT ADD");
                return false;
            }
        } catch (e) {
            log("EGP Media [" + label + "] ERR: " + e.toString());
            return false;
        }
    }

    var isAutoQuit = ($.global.__AUTO_QUIT__ === true);
    var buildSuccess = false;
    var buildError = null;
    var securityBlocked = false;

    if (isAutoQuit) {
        app.beginSuppressDialogs();
    }
    try {
        var securitySetting = 0;
        try {
            securitySetting = app.preferences.getPrefAsLong("Main Pref Section", "Pref_SCRIPTING_FILE_NETWORK_SECURITY");
        } catch (prefErr) {
            securitySetting = 0;
        }
        if (securitySetting !== 1) {
            securityBlocked = true;
            log("BLOCKED: Pref_SCRIPTING_FILE_NETWORK_SECURITY is " + securitySetting);
            if (!isAutoQuit) {
                alert("Please enable 'Allow Scripts to Write Files and Access Network' in After Effects Preferences > Scripting & Expressions, click OK, and run build_template.jsx again.");
                try {
                    app.executeCommand(3131);
                } catch (cmdErr) {}
            }
            return;
        }

        log("Starting Mosaic_Logo_Reveal build...");
        app.newProject();
        app.project.bitsPerChannel = 8;

        var W = 1920;
        var H = 1080;
        var FPS = 30;
        var PA = 1.0;

        var folderMedia = app.project.items.addFolder("01_Media_Placeholders");
        var folderPrecomps = app.project.items.addFolder("02_Precomps");
        var folderAssets = app.project.items.addFolder("03_Assets");

        // 1. Import Placeholders & Create Media_01..Media_08 precomps
        var mediaComps = [];
        var mediaLayersForEGP = [];
        for (var i = 1; i <= 8; i++) {
            var num = (i < 10 ? "0" : "") + i;
            var imgPath = PLACEHOLDER_DIR + "\\Placeholder_" + num + ".png";
            var imgFile = new File(imgPath);
            if (!imgFile.exists) {
                throw new Error("Missing placeholder: " + imgPath);
            }
            var io = new ImportOptions(imgFile);
            var footage = app.project.importFile(io);
            footage.parentFolder = folderAssets;

            var mComp = app.project.items.addComp("Media_" + num, W, H, PA, 3.0, FPS);
            mComp.parentFolder = folderMedia;
            var mLayer = mComp.layers.add(footage);
            mLayer.name = "Replaceable_Media_" + num;
            mLayer.startTime = 0;
            mLayer.outPoint = 3.0;
            mediaComps.push(mComp);
            mediaLayersForEGP.push(mLayer);
        }
        log("Imported 8 placeholders and built Media_01..Media_08 precomps.");

        // 2. Import Logo Placeholder & Build Logo_Placeholder_Comp
        var logoFile = new File(PLACEHOLDER_DIR + "\\Logo_Placeholder.png");
        if (!logoFile.exists) {
            throw new Error("Missing logo placeholder: " + logoFile.fsName);
        }
        var logoFootage = app.project.importFile(new ImportOptions(logoFile));
        logoFootage.parentFolder = folderAssets;

        var logoComp = app.project.items.addComp("Logo_Placeholder_Comp", W, H, PA, 9.0, FPS);
        logoComp.parentFolder = folderPrecomps;

        var logoImgLayer = logoComp.layers.add(logoFootage);
        logoImgLayer.name = "Logo_Image";
        logoImgLayer.startTime = 0;
        logoImgLayer.outPoint = 9.0;
        logoImgLayer.property("ADBE Transform Group").property("ADBE Opacity").expression =
            'comp("Mosaic_Logo_Reveal").layer("CONTROLS").effect("Use Text Logo")(1) == 1 ? 0 : 100;';

        var logoTextLayer = logoComp.layers.addText("LOGO");
        logoTextLayer.name = "Logo_Text";
        logoTextLayer.startTime = 0;
        logoTextLayer.outPoint = 9.0;
        var ltProp = logoTextLayer.property("ADBE Text Properties").property("ADBE Text Document");
        var ltDoc = ltProp.value;
        ltDoc.resetCharStyle();
        ltDoc.fontSize = 195;
        ltDoc.fillColor = [0.96, 0.965, 0.98];
        ltDoc.font = "Impact";
        ltDoc.fauxItalic = true;
        ltDoc.tracking = 20;
        ltDoc.justification = ParagraphJustification.CENTER_JUSTIFY;
        ltProp.setValue(ltDoc);
        logoTextLayer.property("ADBE Transform Group").property("ADBE Anchor Point").expression =
            'var r = sourceRectAtTime(time, false); [r.left + r.width / 2, r.top + r.height / 2];';
        logoTextLayer.property("ADBE Transform Group").property("ADBE Position").setValue([960, 470]);
        logoTextLayer.property("ADBE Transform Group").property("ADBE Opacity").expression =
            'comp("Mosaic_Logo_Reveal").layer("CONTROLS").effect("Use Text Logo")(1) == 1 ? 100 : 0;';
        log("Built Logo_Placeholder_Comp.");

        // 3. Build Montage_Sequence (5.2s, 30fps)
        var montageComp = app.project.items.addComp("Montage_Sequence", W, H, PA, 5.2, FPS);
        montageComp.parentFolder = folderPrecomps;

        // Accelerating clip schedule matching reference tempo (0.00s -> 4.90s)
        var schedule = [
            { start: 0.00, end: 0.90, s0: [100, 100], s1: [110, 110] },
            { start: 0.70, end: 1.50, s0: [112, 112], s1: [102, 102] },
            { start: 1.30, end: 2.05, s0: [100, 100], s1: [112, 112] },
            { start: 1.85, end: 2.55, s0: [110, 110], s1: [100, 100] },
            { start: 2.35, end: 3.00, s0: [100, 100], s1: [113, 113] },
            { start: 2.80, end: 3.40, s0: [112, 112], s1: [102, 102] },
            { start: 3.20, end: 3.80, s0: [100, 100], s1: [114, 114] },
            { start: 3.60, end: 4.95, s0: [100, 100], s1: [118, 118] }
        ];

        // Add clips bottom-to-top so later clips appear on top with Block Dissolve wipes
        for (var j = 0; j < 8; j++) {
            var sch = schedule[j];
            var clipLayer = montageComp.layers.add(mediaComps[j]);
            clipLayer.moveToBeginning();
            clipLayer.startTime = sch.start;
            clipLayer.inPoint = sch.start;
            clipLayer.outPoint = sch.end;

            var scaleProp = clipLayer.property("ADBE Transform Group").property("ADBE Scale");
            keyProp(scaleProp, [[sch.start, sch.s0], [sch.end, sch.s1]], false);

            if (j > 0) {
                var bd = clipLayer.property("ADBE Effect Parade").addProperty("ADBE Block Dissolve");
                bd.property(2).setValue(160); // Block Width
                bd.property(3).setValue(154); // Block Height
                bd.property(4).setValue(0);   // Soft Edges off
                keyProp(bd.property(1), [
                    [sch.start, 100],
                    [sch.start + 0.22, 0]
                ], false);
            }
        }

        // Opening Dark Grid Reveal (6x4 big blocks clearing over Media 01)
        var openSolid = montageComp.layers.addSolid([0.035, 0.03, 0.11], "Opening_Dark_Grid", W, H, PA, 0.8);
        openSolid.moveToBeginning();
        openSolid.startTime = 0.0;
        openSolid.outPoint = 0.72;
        var openFill = openSolid.property("ADBE Effect Parade").addProperty("ADBE Fill");
        openFill.property(3).expression = 'comp("Mosaic_Logo_Reveal").layer("CONTROLS").effect("Background Color")(1);';
        var openBD = openSolid.property("ADBE Effect Parade").addProperty("ADBE Block Dissolve");
        openBD.property(2).setValue(320); // 1920 / 6
        openBD.property(3).setValue(270); // 1080 / 4
        openBD.property(4).setValue(0);
        keyProp(openBD.property(1), [
            [0.02, 0],
            [0.65, 100]
        ], true);
        log("Built Montage_Sequence.");

        // 4. Build Master Composition: Mosaic_Logo_Reveal (9.0s, 30fps)
        var mainComp = app.project.items.addComp("Mosaic_Logo_Reveal", W, H, PA, 9.0, FPS);

        // CONTROLS Null
        var controls = mainComp.layers.addNull(9.0);
        controls.name = "CONTROLS";
        controls.enabled = false;
        controls.guideLayer = true;
        addControl(controls, "ADBE Slider Control", "Logo Scale (%)", 100);
        addControl(controls, "ADBE Checkbox Control", "Use Text Logo", 0);
        addControl(controls, "ADBE Checkbox Control", "Tint Logo", 0);
        addControl(controls, "ADBE Color Control", "Logo Tint Color", [1, 1, 1, 1]);
        addControl(controls, "ADBE Color Control", "Tagline Color", [0.69, 0.70, 0.75, 1]);
        addControl(controls, "ADBE Color Control", "Background Color", [0.04, 0.035, 0.11, 1]);
        addControl(controls, "ADBE Color Control", "Flash Color", [1.0, 0.90, 0.77, 1]);
        addControl(controls, "ADBE Slider Control", "Flash Intensity (%)", 100);
        addControl(controls, "ADBE Slider Control", "Mosaic Overlay (%)", 100);
        addControl(controls, "ADBE Slider Control", "Montage Desaturation (%)", 25);

        // Background Solid with Radial Vignette Ramp
        var bgSolid = mainComp.layers.addSolid([0.04, 0.035, 0.11], "Background_Vignette", W, H, PA, 9.0);
        bgSolid.moveToEnd();
        var bgRamp = bgSolid.property("ADBE Effect Parade").addProperty("ADBE Ramp");
        bgRamp.property(5).setValue(2); // Radial Ramp
        bgRamp.property(1).setValue([960, 540]);
        bgRamp.property(3).setValue([960, 1320]);
        bgRamp.property(2).expression =
            'var c = thisComp.layer("CONTROLS").effect("Background Color")(1);\n' +
            '[Math.min(1, c[0]*1.8 + 0.025), Math.min(1, c[1]*1.8 + 0.02), Math.min(1, c[2]*1.8 + 0.06), 1];';
        bgRamp.property(4).expression =
            'var c = thisComp.layer("CONTROLS").effect("Background Color")(1);\n' +
            '[c[0]*0.38, c[1]*0.38, c[2]*0.38, 1];';

        // Ambient Horizontal Warm Back-Glow (4.40s -> 6.80s, matches reference frame 00:08)
        var backGlow = mainComp.layers.addSolid([1.0, 0.65, 0.42], "Ambient_Warm_BackGlow", W, H, PA, 2.5);
        backGlow.moveBefore(bgSolid);
        backGlow.startTime = 4.40;
        backGlow.inPoint = 4.40;
        backGlow.outPoint = 6.80;
        backGlow.blendingMode = BlendingMode.ADD;
        var bgFill = backGlow.property("ADBE Effect Parade").addProperty("ADBE Fill");
        bgFill.property(3).expression =
            'var f = thisComp.layer("CONTROLS").effect("Flash Color")(1);\n' +
            '[f[0], f[1]*0.78, f[2]*0.62, 1];';
        addMaskEllipse(backGlow, 960, 510, 920, 175, 220);
        var bgBlur = backGlow.property("ADBE Effect Parade").addProperty("ADBE Box Blur2");
        bgBlur.property(1).setValue(130);
        bgBlur.property(2).setValue(3);
        var bgOp = backGlow.property("ADBE Transform Group").property("ADBE Opacity");
        keyProp(bgOp, [
            [4.40, 0],
            [4.75, 32],
            [5.60, 12],
            [6.80, 0]
        ], true);
        bgOp.expression = 'value * clamp(thisComp.layer("CONTROLS").effect("Flash Intensity (%)")(1) / 100, 0, 2);';

        // Base Montage Layer (0.00s -> 4.78s)
        var montageBase = mainComp.layers.add(montageComp);
        montageBase.name = "Montage_Base";
        montageBase.moveBefore(backGlow);
        montageBase.startTime = 0;
        montageBase.inPoint = 0;
        montageBase.outPoint = 4.78;
        keyProp(montageBase.property("ADBE Transform Group").property("ADBE Opacity"), [
            [4.58, 100],
            [4.75, 0]
        ], false);

        // Mosaic Layer 1: Large Block Overlay (320x270)
        var mosaicLarge = mainComp.layers.add(montageComp);
        mosaicLarge.name = "Mosaic_Tiles_Large";
        mosaicLarge.moveBefore(montageBase);
        mosaicLarge.startTime = -0.14;
        mosaicLarge.inPoint = 0.45;
        mosaicLarge.outPoint = 4.75;
        mosaicLarge.property("ADBE Transform Group").property("ADBE Scale").setValue([114, 114]);
        var mlBD = mosaicLarge.property("ADBE Effect Parade").addProperty("ADBE Block Dissolve");
        mlBD.property(2).setValue(320);
        mlBD.property(3).setValue(270);
        mlBD.property(4).setValue(0);
        keyProp(mlBD.property(1), [
            [0.45, 72], [1.0, 56], [1.5, 65], [2.0, 54], [2.5, 64], [3.0, 56], [3.5, 66], [4.1, 55], [4.7, 62]
        ], false);
        keyProp(mosaicLarge.property("ADBE Transform Group").property("ADBE Opacity"), [
            [0.45, 0], [0.68, 52], [4.55, 52], [4.73, 0]
        ], false);
        mosaicLarge.property("ADBE Transform Group").property("ADBE Opacity").expression =
            'value * clamp(thisComp.layer("CONTROLS").effect("Mosaic Overlay (%)")(1) / 100, 0, 1.5);';

        // Mosaic Layer 2: Small Screen Tiles (160x154)
        var mosaicSmall = mainComp.layers.add(montageComp);
        mosaicSmall.name = "Mosaic_Tiles_Small_Screen";
        mosaicSmall.moveBefore(mosaicLarge);
        mosaicSmall.startTime = 0.14;
        mosaicSmall.inPoint = 0.55;
        mosaicSmall.outPoint = 4.75;
        mosaicSmall.blendingMode = BlendingMode.SCREEN;
        mosaicSmall.property("ADBE Transform Group").property("ADBE Scale").setValue([108, 108]);
        var msBD = mosaicSmall.property("ADBE Effect Parade").addProperty("ADBE Block Dissolve");
        msBD.property(2).setValue(160);
        msBD.property(3).setValue(154);
        msBD.property(4).setValue(0);
        keyProp(msBD.property(1), [
            [0.55, 76], [1.2, 66], [1.9, 74], [2.6, 65], [3.3, 73], [4.0, 64], [4.7, 70]
        ], false);
        keyProp(mosaicSmall.property("ADBE Transform Group").property("ADBE Opacity"), [
            [0.55, 0], [0.78, 44], [4.55, 44], [4.73, 0]
        ], false);
        mosaicSmall.property("ADBE Transform Group").property("ADBE Opacity").expression =
            'value * clamp(thisComp.layer("CONTROLS").effect("Mosaic Overlay (%)")(1) / 100, 0, 1.5);';

        // Mosaic Layer 3: Pixel Mosaic Accents (Overlay)
        var mosaicPixels = mainComp.layers.add(montageComp);
        mosaicPixels.name = "Mosaic_Pixel_Accents";
        mosaicPixels.moveBefore(mosaicSmall);
        mosaicPixels.startTime = 0.0;
        mosaicPixels.inPoint = 0.60;
        mosaicPixels.outPoint = 4.75;
        mosaicPixels.blendingMode = BlendingMode.OVERLAY;
        var mpEff = mosaicPixels.property("ADBE Effect Parade").addProperty("ADBE Mosaic");
        mpEff.property(1).setValue(12);
        mpEff.property(2).setValue(7);
        mpEff.property(3).setValue(1);
        var mpBD = mosaicPixels.property("ADBE Effect Parade").addProperty("ADBE Block Dissolve");
        mpBD.property(2).setValue(160);
        mpBD.property(3).setValue(154);
        mpBD.property(4).setValue(0);
        mpBD.property(1).setValue(78);
        keyProp(mosaicPixels.property("ADBE Transform Group").property("ADBE Opacity"), [
            [0.60, 0], [0.85, 52], [4.55, 52], [4.73, 0]
        ], false);
        mosaicPixels.property("ADBE Transform Group").property("ADBE Opacity").expression =
            'value * clamp(thisComp.layer("CONTROLS").effect("Mosaic Overlay (%)")(1) / 100, 0, 1.5);';

        // Mosaic Layer 4: Thin Crisp White Grid Lines (Screen)
        var gridSolid = mainComp.layers.addSolid([1, 1, 1], "Mosaic_Grid_Lines", W, H, PA, 4.75);
        gridSolid.moveBefore(mosaicPixels);
        gridSolid.startTime = 0.0;
        gridSolid.inPoint = 0.25;
        gridSolid.outPoint = 4.75;
        gridSolid.blendingMode = BlendingMode.SCREEN;
        var gridEff = gridSolid.property("ADBE Effect Parade").addProperty("ADBE Grid");
        gridEff.property("Size From").setValue(3); // Width & Height Sliders
        gridEff.property("Width").setValue(160);
        gridEff.property("Height").setValue(154);
        gridEff.property("Border").setValue(1.5);
        gridEff.property("Color").setValue([1, 1, 1, 1]);
        var gridBD = gridSolid.property("ADBE Effect Parade").addProperty("ADBE Block Dissolve");
        gridBD.property(2).setValue(320);
        gridBD.property(3).setValue(270);
        gridBD.property(4).setValue(0);
        gridBD.property(1).setValue(68);
        keyProp(gridSolid.property("ADBE Transform Group").property("ADBE Opacity"), [
            [0.25, 0], [0.55, 30], [4.55, 30], [4.73, 0]
        ], false);
        gridSolid.property("ADBE Transform Group").property("ADBE Opacity").expression =
            'value * clamp(thisComp.layer("CONTROLS").effect("Mosaic Overlay (%)")(1) / 100, 0, 1.5);';

        // Montage Grade Adjustment Layer (subtle desaturation + rising pre-flash glow)
        var adjMontage = mainComp.layers.addSolid([1, 1, 1], "Montage_Grade_Adj", W, H, PA, 4.75);
        adjMontage.adjustmentLayer = true;
        adjMontage.moveBefore(gridSolid);
        adjMontage.startTime = 0.0;
        adjMontage.inPoint = 0.0;
        adjMontage.outPoint = 4.75;
        var adjTint = adjMontage.property("ADBE Effect Parade").addProperty("ADBE Tint");
        adjTint.property(1).setValue([0.04, 0.04, 0.09, 1]);
        adjTint.property(2).setValue([0.96, 0.96, 0.98, 1]);
        adjTint.property(3).expression = 'clamp(thisComp.layer("CONTROLS").effect("Montage Desaturation (%)")(1), 0, 100);';
        var adjGlow = adjMontage.property("ADBE Effect Parade").addProperty("ADBE Glow2");
        adjGlow.property(2).setValue(62);
        adjGlow.property(3).setValue(45);
        keyProp(adjGlow.property(4), [
            [0.0, 0.12],
            [3.60, 0.18],
            [4.62, 2.30]
        ], true);

        // Logo Reveal Layer (4.55s -> 9.00s)
        var logoLayer = mainComp.layers.add(logoComp);
        logoLayer.name = "Logo_Reveal";
        logoLayer.moveBefore(adjMontage);
        logoLayer.startTime = 0.0;
        logoLayer.inPoint = 4.55;
        logoLayer.outPoint = 9.00;
        var logoScale = logoLayer.property("ADBE Transform Group").property("ADBE Scale");
        keyProp(logoScale, [
            [4.55, [114, 114]],
            [5.55, [100, 100]],
            [8.90, [103, 103]]
        ], true);
        logoScale.expression =
            'var s = clamp(thisComp.layer("CONTROLS").effect("Logo Scale (%)")(1), 10, 300) / 100;\n' +
            'value * s;';
        keyProp(logoLayer.property("ADBE Transform Group").property("ADBE Opacity"), [
            [4.55, 0],
            [4.88, 100],
            [8.20, 100],
            [8.90, 0]
        ], true);

        // Optional Logo Tint Fill
        var logoFill = logoLayer.property("ADBE Effect Parade").addProperty("ADBE Fill");
        logoFill.property(3).expression = 'thisComp.layer("CONTROLS").effect("Logo Tint Color")(1);';
        logoFill.property(7).expression = 'thisComp.layer("CONTROLS").effect("Tint Logo")(1) == 1 ? 1 : 0;';

        // Metallic Sheen Sweep across Logo
        try {
            var sweep = logoLayer.property("ADBE Effect Parade").addProperty("CC Light Sweep");
            sweep.property("Direction").setValue(-28);
            sweep.property("Width").setValue(85);
            sweep.property("Sweep Intensity").setValue(46);
            sweep.property("Edge Intensity").setValue(18);
            keyProp(sweep.property("Center"), [
                [4.95, [220, 470]],
                [6.15, [1700, 470]]
            ], true);
            log("Added CC Light Sweep to Logo_Reveal.");
        } catch (sweepErr) {
            log("CC Light Sweep skipped: " + sweepErr.toString());
        }

        // Subtle Glow on Logo entrance
        var logoGlow = logoLayer.property("ADBE Effect Parade").addProperty("ADBE Glow2");
        logoGlow.property(2).setValue(52);
        logoGlow.property(3).setValue(55);
        keyProp(logoGlow.property(4), [
            [4.60, 2.0],
            [5.35, 0.14],
            [8.20, 0.08]
        ], true);

        // Tagline Layer (5.05s -> 9.00s)
        var tagLayer = mainComp.layers.addText("YOUR TAGLINE");
        tagLayer.name = "Tagline_Text";
        tagLayer.moveBefore(logoLayer);
        tagLayer.startTime = 5.05;
        tagLayer.inPoint = 5.05;
        tagLayer.outPoint = 9.00;
        var tagTextProp = tagLayer.property("ADBE Text Properties").property("ADBE Text Document");
        var tagDoc = tagTextProp.value;
        tagDoc.resetCharStyle();
        tagDoc.fontSize = 30;
        tagDoc.fillColor = [0.69, 0.70, 0.75];
        try {
            tagDoc.font = "SegoeUI-Light";
        } catch (fErr) {
            tagDoc.font = "ArialMT";
        }
        tagDoc.tracking = 140;
        tagDoc.justification = ParagraphJustification.CENTER_JUSTIFY;
        tagTextProp.setValue(tagDoc);

        var tagFill = tagLayer.property("ADBE Effect Parade").addProperty("ADBE Fill");
        tagFill.property(3).expression = 'thisComp.layer("CONTROLS").effect("Tagline Color")(1);';

        keyProp(tagLayer.property("ADBE Transform Group").property("ADBE Position"), [
            [5.05, [960, 692]],
            [5.85, [960, 672]]
        ], true);
        keyProp(tagLayer.property("ADBE Transform Group").property("ADBE Opacity"), [
            [5.05, 0],
            [5.80, 82],
            [8.20, 82],
            [8.85, 0]
        ], true);

        // Optical Flash Transition (4.20s -> 5.65s)
        // 1) Lens Flare
        var flareSolid = mainComp.layers.addSolid([0, 0, 0], "Flash_LensFlare", W, H, PA, 1.5);
        flareSolid.moveBefore(tagLayer);
        flareSolid.startTime = 4.20;
        flareSolid.inPoint = 4.20;
        flareSolid.outPoint = 5.65;
        flareSolid.blendingMode = BlendingMode.SCREEN;
        var lensFlare = flareSolid.property("ADBE Effect Parade").addProperty("ADBE Lens Flare");
        lensFlare.property(3).setValue(3); // 105mm Prime
        keyProp(lensFlare.property(1), [
            [4.20, [1160, 320]],
            [5.20, [1010, 445]]
        ], true);
        keyProp(lensFlare.property(2), [
            [4.20, 0],
            [4.65, 250],
            [5.00, 65],
            [5.55, 0]
        ], true);
        var flareTint = flareSolid.property("ADBE Effect Parade").addProperty("ADBE Tint");
        flareTint.property(2).expression = 'thisComp.layer("CONTROLS").effect("Flash Color")(1);';
        flareTint.property(3).setValue(45);
        flareSolid.property("ADBE Transform Group").property("ADBE Opacity").expression =
            'clamp(thisComp.layer("CONTROLS").effect("Flash Intensity (%)")(1), 0, 200);';

        // 2) Whiteout Radial Bloom (matches upper-right hot optical bloom in frame 00:07)
        var bloomSolid = mainComp.layers.addSolid([1.0, 0.92, 0.82], "Flash_Whiteout_Bloom", W, H, PA, 1.3);
        bloomSolid.moveBefore(flareSolid);
        bloomSolid.startTime = 4.30;
        bloomSolid.inPoint = 4.30;
        bloomSolid.outPoint = 5.50;
        bloomSolid.blendingMode = BlendingMode.ADD;
        var bloomFill = bloomSolid.property("ADBE Effect Parade").addProperty("ADBE Fill");
        bloomFill.property(3).expression =
            'var f = thisComp.layer("CONTROLS").effect("Flash Color")(1);\n' +
            '[Math.min(1, f[0]*0.3 + 0.7), Math.min(1, f[1]*0.3 + 0.65), Math.min(1, f[2]*0.3 + 0.6), 1];';
        addMaskEllipse(bloomSolid, 1080, 380, 680, 520, 280);
        var bloomBlur = bloomSolid.property("ADBE Effect Parade").addProperty("ADBE Box Blur2");
        bloomBlur.property(1).setValue(160);
        bloomBlur.property(2).setValue(2);
        var bloomOp = bloomSolid.property("ADBE Transform Group").property("ADBE Opacity");
        keyProp(bloomOp, [
            [4.30, 0],
            [4.65, 96],
            [4.98, 28],
            [5.45, 0]
        ], true);
        bloomOp.expression = 'value * clamp(thisComp.layer("CONTROLS").effect("Flash Intensity (%)")(1) / 100, 0, 2);';

        // 3) Anamorphic Horizontal Streak
        var streakSolid = mainComp.layers.addSolid([1.0, 0.88, 0.74], "Flash_Anamorphic_Streak", W, 180, PA, 1.2);
        streakSolid.moveBefore(bloomSolid);
        streakSolid.startTime = 4.35;
        streakSolid.inPoint = 4.35;
        streakSolid.outPoint = 5.45;
        streakSolid.blendingMode = BlendingMode.ADD;
        streakSolid.property("ADBE Transform Group").property("ADBE Position").setValue([960, 460]);
        var streakFill = streakSolid.property("ADBE Effect Parade").addProperty("ADBE Fill");
        streakFill.property(3).expression = 'thisComp.layer("CONTROLS").effect("Flash Color")(1);';
        var streakBlurH = streakSolid.property("ADBE Effect Parade").addProperty("ADBE Box Blur2");
        streakBlurH.property(1).setValue(190);
        streakBlurH.property(3).setValue(2); // Horizontal
        var streakBlurV = streakSolid.property("ADBE Effect Parade").addProperty("ADBE Box Blur2");
        streakBlurV.property(1).setValue(38);
        streakBlurV.property(3).setValue(3); // Vertical
        var streakOp = streakSolid.property("ADBE Transform Group").property("ADBE Opacity");
        keyProp(streakOp, [
            [4.35, 0],
            [4.65, 85],
            [5.35, 0]
        ], true);
        streakOp.expression = 'value * clamp(thisComp.layer("CONTROLS").effect("Flash Intensity (%)")(1) / 100, 0, 2);';

        // Keep CONTROLS at top
        controls.moveToBeginning();
        mainComp.time = 6.2; // Clean poster frame showing Logo + Tagline
        mainComp.openInEssentialGraphics();
        log("Built Mosaic_Logo_Reveal master comp.");

        // 5. Wire Essential Graphics Panel for Premiere Pro
        mapLayerToEGP(logoImgLayer, mainComp, "Logo (Image / Video)");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Use Text Logo").property(1), mainComp, "Use Text Logo Instead");
        mapPropertyToEGP(ltProp, mainComp, "Text Logo");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Logo Scale (%)").property(1), mainComp, "Logo Scale (%)");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Tint Logo").property(1), mainComp, "Tint Logo Color");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Logo Tint Color").property(1), mainComp, "Logo Tint Color");
        mapPropertyToEGP(tagTextProp, mainComp, "Tagline Text");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Tagline Color").property(1), mainComp, "Tagline Color");

        for (var m = 0; m < 8; m++) {
            var mNum = (m + 1 < 10 ? "0" : "") + (m + 1);
            mapLayerToEGP(mediaLayersForEGP[m], mainComp, "Media " + mNum);
        }

        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Background Color").property(1), mainComp, "Background Color");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Flash Color").property(1), mainComp, "Flash / Flare Color");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Flash Intensity (%)").property(1), mainComp, "Flash Intensity (%)");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Mosaic Overlay (%)").property(1), mainComp, "Mosaic Overlay (%)");
        mapPropertyToEGP(controls.property("ADBE Effect Parade").property("Montage Desaturation (%)").property(1), mainComp, "Montage Desaturation (%)");

        // 6. Save .aep and Export .mogrt
        var aepFile = new File(AEP_PATH);
        app.project.save(aepFile);
        log("Saved AEP: " + aepFile.fsName);

        mainComp.motionGraphicsTemplateName = "Mosaic Logo Reveal";
        var mogrtFile = new File(MOGRT_PATH);
        var exported = mainComp.exportAsMotionGraphicsTemplate(true, mogrtFile.fsName);
        var mogrtExists = mogrtFile.exists;
        log("Exported MOGRT (returned=" + exported + ", exists=" + mogrtExists + "): " + mogrtFile.fsName);
        if (!exported && !mogrtExists) {
            throw new Error("exportAsMotionGraphicsTemplate failed to create " + mogrtFile.fsName);
        }

        app.project.save(aepFile);
        buildSuccess = true;
        log("Build finished successfully.");
    } catch (err) {
        buildError = err.toString() + " (line " + (err.line || "?") + ")";
        log("FATAL ERROR: " + buildError);
    } finally {
        writeLog();
        if (isAutoQuit) {
            app.endSuppressDialogs(false);
            try {
                app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
            } catch (e1) {}
            try {
                app.quit();
            } catch (e2) {}
        } else if (!securityBlocked) {
            if (buildSuccess) {
                alert("Template Ready!\n\nMOGRT: " + MOGRT_PATH + "\nAEP: " + AEP_PATH + "\n\nDrag Mosaic_Logo_Reveal.mogrt into Premiere Pro's Graphics Templates panel.");
            } else if (buildError) {
                alert("Build Error:\n\n" + buildError);
            }
        }
    }
})();
