
$(function()
{
    let canvas;
    let canvasT;
    let canvasH;
    let canvasU;
    let ctx;
    let ctxT;
    let ctxH;
    let ctxU;

    const minFontSize = 1;
    const maxFontSize = 80;

    let images = [new Image(), new Image(), new Image(), new Image(), new Image(), new Image(), new Image()];

    let textA;
    let textB;

    let bgR;
    let bgG;
    let bgB;

    let bgBorderR;
    let bgBorderG;
    let bgBorderB;

    let fontR;
    let fontG;
    let fontB;

    let fontRLower;
    let fontGLower;
    let fontBLower;

    let fontBorderR;
    let fontBorderG;
    let fontBorderB;

    let fontBorderLowerR;
    let fontBorderLowerG;
    let fontBorderLowerB;

    let fontSize;
    let fontSizeLower;

    let textPositionX;
    let textPositionXLower;

    let textPositionY;
    let textPositionYLower;

    let spacing;
    let spacingLower;

    let borderSize;
    let borderSizeLower;

    let isBold;
    let isBoldLower;

    let isItalic;
    let isItalicLower;

    let fontName = "KouzanMouhituFontOTF";
    let fontNameLower = "KouzanMouhituFontOTF";

    let selectedImageNum = 0;
    let imagePositionX;
    let imagePositionY;
    let imageSize;
    let imageVisible = true;
    let isCustomImage = false;
    let customImage = new Image();

    let fixedWidth;
    let fixedHeight;

    let imageWidth;
    let imageHeight;

    let canvasOffset;

    let rewinds;
    let maxRewindCount = 10;
    let currentRewindNum = 0;
    let rewindBefore;

    const Axis = 
    {
        X: "x",
        Y: "y"
    }

    const HighlightDrawType = 
    {
        Text: "text",
        Border: "border"
    }

    const Operation =
    {
        Initialize:"Initialize",

        UpperText: "UpperText",
        UpperFontSize: "UpperFontSize",
        UpperLetterSpacing: "UpperLetterSpacing",
        UpperX: "UpperX",
        UpperY: "UpperY",
        UpperBorderTickness: "UpperBorderTickness",
        UpperFontBold: "UpperFontBold",
        UpperFontItalic: "UpperFontItalic",
        UpperFontType: "UpperFontType",
        UpperTextColorR: "UpperTextColorR",
        UpperTextColorG: "UpperTextColorG",
        UpperTextColorB: "UpperTextColorB",
        UpperBorderColorR: "UpperBorderColorR",
        UpperBorderColorG: "UpperBorderColorG",
        UpperBorderColorB: "UpperBorderColorB",
        
        LowerText: "LowerText",
        LowerFontSize: "LowerFontSize",
        LowerLetterSpacing: "LowerLetterSpacing",
        LowerX: "LowerX",
        LowerY: "LowerY",
        LowerBorderTickness: "LowerBorderTickness",
        LowerFontBold: "LowerFontBold",
        LowerFontItalic: "LowerFontItalic",
        LowerFontType: "LowerFontType",
        LowerTextColorR: "LowerTextColorR",
        LowerTextColorG: "LowerTextColorG",
        LowerTextColorB: "LowerTextColorB",
        LowerBorderColorR: "LowerBorderColorR",
        LowerBorderColorG: "LowerBorderColorG",
        LowerBorderColorB: "LowerBorderColorB",

        ImageType:"ImageType",
        ImageX:"ImageX",
        ImageY:"ImageY",
        ImageSize:"ImageSize",
        
        BGColorR:"BGColorR",
        BGColorG:"BGColorG",
        BGColorB:"BGColorB",
        BGBorderColorR:"BGBorderColorR",
        BGBorderColorG:"BGBorderColorG",
        BGBorderColorB:"BGBorderColorB",
        
        DragUpper:"DragUpper",
        DragLower:"DragLower",
        DragImage:"DragImage"

    }

    class Rewind
    {
        constructor(operation, data)
        {
            this.operation = operation;
            this.data = data;
        }
    }

    $(
        function()
        {
            let url = window.location.href;

            canvas = document.getElementById('canvas-export');
            canvasT = document.getElementById('canvas-text');
            canvasH = document.getElementById('canvas-highlight');
            canvasU = document.getElementById('canvas-upscaled');

            ctx = canvas.getContext('2d');
            ctxT = canvasT.getContext('2d');
            ctxH = canvasH.getContext('2d');
            ctxU = canvasU.getContext('2d');

            images[0].src = new URL("img/manekineko1.png", url);
            images[1].src = new URL("img/manekineko2.png", url);
            images[2].src = new URL("img/manekineko3.png", url);
            images[3].src = new URL("img/manekineko4.png", url);
            images[4].src = new URL("img/manekineko5.png", url);
            images[5].src = new URL("img/fukusuke.png", url);
            images[6].src = new URL("img/sumou.png", url);

            updateVariables();
            updateCanvas();
            updateTextAnchor();
            updateImageAnchor();
            setEasyMode();
            maxRewindCount *= 2;
            initRewinds();
        }
    );

    let initInterval = setInterval(
        function()
        {
            updateVariables();
            updateCanvas();
            updateTextAnchor();
            updateImageAnchor();
        },
        1000
    );

    $(".update-input").on("input",
        function()
        {
            updateVariables();
            updateCanvas();
            updateTextAnchor();
            updateImageAnchor();
        }
    );
    $(".update-change").on("change",
        function()
        {
            updateVariables();
            //Update preview image
            updateCanvas();
        }
    );

    /*Highlighting */
    $(".highlight-text-upper").on("focus",
        function()
        {
            updateVariables();
            updateHighlightText(HighlightDrawType.Text);
        }
    );
    $(".highlight-text-lower").on("focus",
        function()
        {
            updateVariables();
            updateHighlightTextLower(HighlightDrawType.Text);
        }
    );
    $(".highlight-border-upper").on("focus",
        function()
        {
            updateVariables();
            updateHighlightText(HighlightDrawType.Border);
        }
    );
    $(".highlight-border-lower").on("focus",
        function()
        {
            updateVariables();
            updateHighlightTextLower(HighlightDrawType.Border);
        }
    );
    function updateHighlightText(hdt)
    {
        ctxH.clearRect(0,0,canvasH.width,canvasH.height);
        drawDecoratedText(textA, textPositionX, textPositionY, 0, 255, 0, fontSize, spacing, borderSize, 0, 255, 0, hdt == HighlightDrawType.Border ? true : false, isBold, isItalic, fontName, ctxH);
    }
    function updateHighlightTextLower(hdt)
    {
        ctxH.clearRect(0,0,canvasH.width,canvasH.height);
        drawDecoratedText(textB, textPositionXLower, textPositionYLower, 0, 255, 0, fontSizeLower, spacingLower, borderSizeLower, 0, 255, 0, hdt == HighlightDrawType.Border ? true : false, isBoldLower, isItalicLower, fontNameLower, ctxH);
    }
    function updateHighlightLine(xPos, yPos, highlightAxis)
    {
        //Highlight of Upper Text
        ctxH.clearRect(0,0,canvasH.width,canvasH.height);
        ctxH.fillStyle = "rgb(0,255,0)";

        switch(highlightAxis)
        {
            case Axis.X:
                ctxH.fillRect(xPos - 1,0,2, canvasH.height);
            break;
            case Axis.Y:
                ctxH.fillRect(0,yPos - 1,canvasH.width, 2);
            break;
        }
    }
    function updateHighlightImage()
    {
        let fixedPosX = imagePositionX - (fixedWidth / 2);
        let fixedPosY = imagePositionY - (fixedHeight / 2);

        ctxH.clearRect(0,0,canvasH.width,canvasH.height);
        ctxH.fillStyle = "rgb(0,255,0)";
        ctxH.fillRect(fixedPosX ,fixedPosY ,fixedWidth , fixedHeight);
    }
    $(".highlight-x-upper").on("focus",
        function()
        {
            updateVariables();
            //Highlight of Upper Text
            updateHighlightLine(textPositionX, textPositionY, Axis.X);
        }
    );
    $(".highlight-x-lower").on("focus",
        function()
        {
            updateVariables();
            //Highlight of Upper Text
            updateHighlightLine(textPositionXLower, textPositionYLower, Axis.X);
        }
    );
    $(".highlight-y-upper").on("focus",
        function()
        {
            updateVariables();
            //Highlight of Upper Text
            updateHighlightLine(textPositionX, textPositionY, Axis.Y);
        }
    );
    $(".highlight-y-lower").on("focus",
        function()
        {
            updateVariables();
            //Highlight of Upper Text
            updateHighlightLine(textPositionXLower, textPositionYLower, Axis.Y);
        }
    );
    $(".highlight-image-x").on("focus",
        function()
        {
            updateVariables();
            updateHighlightLine(imagePositionX, imagePositionY, Axis.Y);
        }
    );
    $(".highlight-image-y").on("focus",
        function()
        {
            updateVariables();
            updateHighlightLine(imagePositionX, imagePositionY, Axis.X);
        }
    );
    $(".highlight-image-size").on("focus",
        function()
        {
            updateVariables();
            updateHighlightImage();
        }
    );
    

    $(".highlight-text-upper").on("focus",
        function()
        {
            $("#canvas-highlight").addClass("open");
        }
    );
    $(".highlight-text-lower").on("focus",
        function()
        {
            $("#canvas-highlight").addClass("open");
        }
    );
    $(".highlight-text-upper").on("blur",
        function()
        {
            $("#canvas-highlight").removeClass("open");
        }
    );
    $(".highlight-text-lower").on("blur",
        function()
        {
            $("#canvas-highlight").removeClass("open");
        }
    );
    $(".highlight-border-upper").on("focus",
        function()
        {
            $("#canvas-highlight").addClass("open");
        }
    );
    $(".highlight-border-lower").on("focus",
        function()
        {
            $("#canvas-highlight").addClass("open");
        }
    );
    $(".highlight-image-size").on("focus",
        function()
        {
            $("#canvas-highlight").addClass("open");
        }
    );
    $(".highlight-border-upper").on("blur",
        function()
        {
            $("#canvas-highlight").removeClass("open");
        }
    );
    $(".highlight-border-lower").on("blur",
        function()
        {
            $("#canvas-highlight").removeClass("open");
        }
    );
    $(".highlight-image-size").on("blur",
        function()
        {
            $("#canvas-highlight").removeClass("open");
        }
    );

    $(".highlight-x-upper").on("input",
        function()
        {
            updateVariables();
            updateHighlightLine(textPositionX, textPositionY, Axis.X);
        }
    );
    $(".highlight-x-lower").on("input",
        function()
        {
            updateVariables();
            updateHighlightLine(textPositionXLower, textPositionYLower, Axis.X);
        }
    );
    $(".highlight-y-upper").on("input",
        function()
        {
            updateVariables();
            updateHighlightLine(textPositionX, textPositionY, Axis.Y);
        }
    );
    $(".highlight-y-lower").on("input",
        function()
        {
            updateVariables();
            updateHighlightLine(textPositionXLower, textPositionYLower, Axis.Y);
        }
    );

    $(".highlight-select").on("focus",
        function()
        {
            $("#canvas-highlight").addClass("select");
        }
    );
    $(".highlight-select").on("blur",
        function()
        {
            $("#canvas-highlight").removeClass("select");
        }
    );

    $("#select-color-bg").on("change",
        function()
        {
            updateBGColors();
            updateVariables();
            //Update preview image
            updateCanvas();
        }
    );
    function updateBGColors()
    {
        let colorBG = document.getElementById("select-color-bg");

        //Background Color
        switch(colorBG.value)
        {
            case "赤":
                $("#input-color-bg-r").val("255");
                $("#input-color-bg-g").val("0");
                $("#input-color-bg-b").val("0");
                break;
            case "緑":
                $("#input-color-bg-r").val("0");
                $("#input-color-bg-g").val("255");
                $("#input-color-bg-b").val("0");
                break;
            case "青":
                $("#input-color-bg-r").val("0");
                $("#input-color-bg-g").val("0");
                $("#input-color-bg-b").val("255");
                break;
        }
    }
    $("#anchor-text-upper").draggable({
        containment: "parent", 
        start: 
        function(event, ui)
        {
            registerRewindBefore(Operation.DragUpper,textPositionX + "," + textPositionY);
        },
        drag: 
        function(event, ui)
        {
            //Move Upper Text
            let anchorTextOffset = $('#anchor-text-upper').offset();
            updateVariables();
            updateCanvas();
            updateDraggedTextAnchor(textA, anchorTextOffset.left, anchorTextOffset.top, textA.length, fontSize, spacing, borderSize, "#input-text_x", "#input-text_y", "#anchor-text-upper");
            
            //Add a rewind
            
        },
        stop: 
        function(event, ui)
        {
            //clamp overflown position
            checkStateAndAddRewind(Operation.DragUpper, textPositionX + "," + textPositionY);
        }
    });
    $("#anchor-text-lower").draggable({
        containment: "parent", 
        start: 
        function(event, ui)
        {
            registerRewindBefore(Operation.DragLower,textPositionXLower + "," + textPositionYLower);
        },
        drag: 
        function(event, ui)
        {
            //Move Upper Text
            let anchorTextOffset = $('#anchor-text-lower').offset();
            updateVariables();
            updateCanvas();
            updateDraggedTextAnchor(textB, anchorTextOffset.left, anchorTextOffset.top, textB.length, fontSizeLower, spacingLower, borderSizeLower, "#input-text_x_lower", "#input-text_y_lower", "#anchor-text-lower");
        
            //Add a rewind
        },
        stop: 
        function(event, ui)
        {
            //clamp overflown position
            checkStateAndAddRewind(Operation.DragLower, textPositionXLower + "," + textPositionYLower);
        }
    });
    $("#button-default-x").on("click",
        function()
        {
            $("#input-text_x").val("52");
            updateVariables();
            updateCanvas();
            updateTextAnchor();
        }
    )
    $("#button-default-x_lower").on("click",
        function()
        {
            $("#input-text_x_lower").val("52");
            updateVariables();
            updateCanvas();
            updateTextAnchor();
        }
    )
    $("#button-default-y").on("click",
        function()
        {
            $("#input-text_y").val("58");
            updateVariables();
            updateCanvas();
            updateTextAnchor();
        }
    )
    $("#button-default-y_lower").on("click",
        function()
        {
            $("#input-text_y_lower").val("222");
            updateVariables();
            updateCanvas();
            updateTextAnchor();
        }
    )
    $("#button-default-image-x").on("click",
        function()
        {
            $("#input-image_x").val("52");
            updateVariables();
            updateCanvas();
            updateImageAnchor();
        }
    )
    $("#button-default-image-y").on("click",
        function()
        {
            $("#input-image_y").val("145");
            updateVariables();
            updateCanvas()
            updateImageAnchor();
        }
    )
    $("#button-default-image-size").on("click",
        function()
        {
            $("#input-image_size").val("70");
            updateVariables();
            updateCanvas()
            updateImageAnchor();
        }
    )

    $(".update-font").on("change",
        function()
        {
            let font = document.getElementById("select-font-text");
            let fontLower = document.getElementById("select-font-text_lower");

            switch(font.value)
            {
                case "衡山毛筆フォント":
                    fontName = "KouzanMouhituFontOTF";
                    break;
                case "明朝体":
                    fontName = "serif";
                    break;
                case "ゴシック体":
                    fontName = "sans-serif";
                    break;
            }

            switch(fontLower.value)
            {
                case "衡山毛筆フォント":
                    fontNameLower = "KouzanMouhituFontOTF";
                    break;
                case "明朝体":
                    fontNameLower = "serif";
                    break;
                case "ゴシック体":
                    fontNameLower = "sans-serif";
                    break;
            }

            updateVariables();
            updateCanvas();
        }
    );
    $("#anchor-image").draggable({
        containment: "parent", 
        start: 
        function(event, ui)
        {
            registerRewindBefore(Operation.DragImage,imagePositionX + "," + imagePositionY);
        },
        drag: 
        function(event, ui)
        {
            //Move Upper Text
            let anchorImageOffset = $('#anchor-image').offset();
            updateVariables();
            updateCanvas();
            updateDraggedImageAnchor(anchorImageOffset.left, anchorImageOffset.top);
        },
        stop: 
        function(event, ui)
        {
            //clamp overflown position
            checkStateAndAddRewind(Operation.DragImage,imagePositionX + "," + imagePositionY);
        }
    });
    $("#select-image").on("change",
        function()
        {
            let imageType = document.getElementById("select-image");
            imageVisible = true;
            isCustomImage = false;

            switch(imageType.value)
            {
                case "非表示":
                    imageVisible = false;
                    break;

                case "千万両":
                    selectedImageNum = 0;
                    break;

                case "パスポート":
                    selectedImageNum = 1;
                    break;
                
                case "我愛你":
                    selectedImageNum = 2;
                    break;
                
                case "信号機":
                    selectedImageNum = 3;
                    break;

                case "合格":
                    selectedImageNum = 4;
                    break;

                case "福助":
                    selectedImageNum = 5;
                    break;
                
                case "力士":
                    selectedImageNum = 6;
                    break;

                case "画像をアップロードする":
                    isCustomImage = true;
                    break;
            }

            $("#tr-image-file").prop("hidden", !isCustomImage);

            updateVariables();
            updateCanvas();
            updateImageAnchor();
        }
    );

    $("input[type='radio'][name='place']").on("click",
        function()
        {
            updatePattern();

            updateVariables();
            updateCanvas();
            updateTextAnchor();
            updateImageAnchor();
        }
    );
    function updatePattern()
    {
        let places = document.getElementsByName("place");
        let pName;

        for(let place of places)
        {
            if(place.checked)
            {
                pName = place.value;
            }
        }

        switch(pName)
        {
            case "1":
                setTextImageProperties(
                    52, 58, 55,
                    52, 222, 55,
                    52, 145, 60);
                break;
            case "2":
                setTextImageProperties(
                    32, 188, 34,
                    74, 188, 34,
                    52, 90, 70);
                break;
            case "3":
                setTextImageProperties(
                    32, 90, 34,
                    74, 90, 34,
                    52, 188, 70);
                break;
        }
    }

    $("#tr-image-file").on("change",
        function(event)
        {
            const files = event.target.files;
            if(files.length > 0)
            {
                const imageData = files[0];
                //customImage.src = customImageFileName;
                const reader = new FileReader();

                reader.onload = (e) => 
                    {
                        customImage.src = e.target.result;
                    };
                
                reader.readAsDataURL(imageData);
            }

            updateVariables();
            updateCanvas();
            updateImageAnchor();
        }
    );

    $("#button-pro").on("click",
        function()
        {
            //Switch to Pro mode
            setProMode();
        }
    );
    $("#button-easy").on("click",
        function()
        {
            //Switch to Easy mode
            setEasyMode();
        }
    );

    //For rewind
    $("#a-undo").on("click",
        function()
        {
            undoRewind();
        }
    );
    $("#a-redo").on("click",
        function()
        {
            redoRewind();
        }
    );
    /*
    $("#input-text_a").on("input",
        function()
        {
            addRewind(Operation.UpperText, textA);
        }
    );
    */
    $("#input-text_a").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperText, textA);
        }
    );
    $("#input-text_a").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperText, textA);
        }
    );

    $("#input-font_size").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperFontSize, fontSize);
        }
    );
    $("#input-font_size").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperFontSize, fontSize);
        }
    );

    $("#input-spacing").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperLetterSpacing, spacing);
        }
    );
    $("#input-spacing").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperLetterSpacing, spacing);
        }
    );

    $("#input-text_x").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperX, textPositionX);
        }
    );
    $("#input-text_x").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperX, textPositionX);
        }
    );

    $("#input-text_y").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperY, textPositionY);
        }
    );
    $("#input-text_y").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperY, textPositionY);
        }
    );

    $("#input-border").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperBorderTickness, borderSize);
        }
    );
    $("#input-border").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperBorderTickness, borderSize);
        }
    );

    $("#input-bold").on("click",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperFontBold, isBold);
        }
    );
    $("#input-bold").on("change",
        function()
        {
            checkStateAndAddRewind(Operation.UpperFontBold, isBold);
        }
    );

    $("#input-italic").on("click",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperFontItalic, isItalic);
        }
    );
    $("#input-italic").on("change",
        function()
        {
            checkStateAndAddRewind(Operation.UpperFontItalic, isItalic);
        }
    );

    $("#select-font-text").on("click",
        function()
        {
            let font = document.getElementById("select-font-text");
            //register a rewindbefore
            registerRewindBefore(Operation.UpperFontType, font.value);
        }
    );
    $("#select-font-text").on("change",
        function()
        {
            let font = document.getElementById("select-font-text");
            checkStateAndAddRewind(Operation.UpperFontType, font.value);
        }
    );

    $("#input-color-text-r").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperTextColorR, fontR);
        }
    );
    $("#input-color-text-r").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperTextColorR, fontR);
        }
    );

    $("#input-color-text-g").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperTextColorG, fontG);
        }
    );
    $("#input-color-text-g").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperTextColorG, fontG);
        }
    );

    $("#input-color-text-b").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperTextColorB, fontB);
        }
    );
    $("#input-color-text-b").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperTextColorB, fontB);
        }
    );

    $("#input-color-text_border-r").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperBorderColorR, fontBorderR);
        }
    );
    $("#input-color-text_border-r").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperBorderColorR, fontBorderR);
        }
    );

    $("#input-color-text_border-g").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperBorderColorG, fontBorderG);
        }
    );
    $("#input-color-text_border-g").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperBorderColorG, fontBorderG);
        }
    );

    $("#input-color-text_border-b").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.UpperBorderColorB, fontBorderB);
        }
    );
    $("#input-color-text_border-b").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.UpperBorderColorB, fontBorderB);
        }
    );

    /*Lower Text Rewind*/
    $("#input-text_b").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerText, textB);
        }
    );
    $("#input-text_b").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerText, textB);
        }
    );

    $("#input-font_size_lower").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerFontSize, fontSizeLower);
        }
    );
    $("#input-font_size_lower").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerFontSize, fontSizeLower);
        }
    );

    $("#input-spacing_lower").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerLetterSpacing, spacingLower);
        }
    );
    $("#input-spacing_lower").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerLetterSpacing, spacingLower);
        }
    );

    $("#input-text_x_lower").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerX, textPositionXLower);
        }
    );
    $("#input-text_x_lower").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerX, textPositionXLower);
        }
    );

    $("#input-text_y_lower").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerY, textPositionYLower);
        }
    );
    $("#input-text_y_lower").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerY, textPositionYLower);
        }
    );

    $("#input-border_lower").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerBorderTickness, borderSizeLower);
        }
    );
    $("#input-border_lower").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerBorderTickness, borderSizeLower);
        }
    );

    $("#input-bold_lower").on("click",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerFontBold, isBoldLower);
        }
    );
    $("#input-bold_lower").on("change",
        function()
        {
            checkStateAndAddRewind(Operation.LowerFontBold, isBoldLower);
        }
    );

    $("#input-italic_lower").on("click",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerFontItalic, isItalicLower);
        }
    );
    $("#input-italic_lower").on("change",
        function()
        {
            checkStateAndAddRewind(Operation.LowerFontItalic, isItalicLower);
        }
    );

    $("#select-font-text_lower").on("click",
        function()
        {
            let fontLower = document.getElementById("select-font-text_lower");
            //register a rewindbefore
            registerRewindBefore(Operation.LowerFontType, fontLower.value);
        }
    );
    $("#select-font-text_lower").on("change",
        function()
        {
            let fontLower = document.getElementById("select-font-text_lower");
            checkStateAndAddRewind(Operation.LowerFontType, fontLower.value);
        }
    );

    $("#input-color-text_lower-r").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerTextColorR, fontRLower);
        }
    );
    $("#input-color-text_lower-r").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerTextColorR, fontRLower);
        }
    );

    $("#input-color-text_lower-g").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerTextColorG, fontGLower);
        }
    );
    $("#input-color-text_lower-g").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerTextColorG, fontGLower);
        }
    );

    $("#input-color-text_lower-b").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerTextColorB, fontBLower);
        }
    );
    $("#input-color-text_lower-b").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerTextColorB, fontBLower);
        }
    );

    $("#input-color-text_border_lower-r").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerBorderColorR, fontBorderLowerR);
        }
    );
    $("#input-color-text_border_lower-r").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerBorderColorR, fontBorderLowerR);
        }
    );

    $("#input-color-text_border_lower-g").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerBorderColorG, fontBorderLowerG);
        }
    );
    $("#input-color-text_border_lower-g").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerBorderColorG, fontBorderLowerG);
        }
    );

    $("#input-color-text_border_lower-b").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.LowerBorderColorB, fontBorderLowerB);
        }
    );
    $("#input-color-text_border_lower-b").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.LowerBorderColorB, fontBorderLowerB);
        }
    );

    /*Image Rewind */
    $("#input-image_x").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.ImageX, imagePositionX);
        }
    );
    $("#input-image_x").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.ImageX, imagePositionX);
        }
    );

    $("#input-image_y").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.ImageY, imagePositionY);
        }
    );
    $("#input-image_y").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.ImageY, imagePositionY);
        }
    );

    $("#input-image_size").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.ImageSize, imageSize);
        }
    );
    $("#input-image_size").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.ImageSize, imageSize);
        }
    );

    /* Background Rewind */
    $("#input-color-bg-r").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.BGColorR, bgR);
        }
    );
    $("#input-color-bg-r").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.BGColorR, bgR);
        }
    );

    $("#input-color-bg-g").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.BGColorG, bgG);
        }
    );
    $("#input-color-bg-g").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.BGColorG, bgG);
        }
    );

    $("#input-color-bg-b").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.BGColorB, bgB);
        }
    );
    $("#input-color-bg-b").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.BGColorB, bgB);
        }
    );
    
    $("#input-color-bg-border-r").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.BGBorderColorR, bgBorderR);
        }
    );
    $("#input-color-bg-border-r").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.BGBorderColorR, bgBorderR);
        }
    );

    $("#input-color-bg-border-g").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.BGBorderColorG, bgBorderG);
        }
    );
    $("#input-color-bg-border-g").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.BGBorderColorG, bgBorderG);
        }
    );

    $("#input-color-bg-border-b").on("focus",
        function()
        {
            //register a rewindbefore
            registerRewindBefore(Operation.BGBorderColorB, bgBorderB);
        }
    );
    $("#input-color-bg-border-b").on("blur",
        function()
        {
            checkStateAndAddRewind(Operation.BGBorderColorB, bgBorderB);
        }
    );


    function setEasyMode()
    {
        $(".pro-only").prop("hidden", true);
        $(".easy-only").prop("hidden", false);
    }

    function setProMode()
    {
        $(".pro-only").prop("hidden", false);
        $(".easy-only").prop("hidden", true);
    }

    function setTextImageProperties(
        t1xPos, t1yPos, t1Size,
        t2xPos, t2yPos, t2Size,
        imgxPos, imgyPos, imgSize)
    {
        $("#input-text_x").val(t1xPos);
        $("#input-text_y").val(t1yPos);
        $("#input-font_size").val(t1Size);

        $("#input-text_x_lower").val(t2xPos);
        $("#input-text_y_lower").val(t2yPos);
        $("#input-font_size_lower").val(t2Size);

        $("#input-image_x").val(imgxPos);
        $("#input-image_y").val(imgyPos);
        $("#input-image_size").val(imgSize);
    }

    function updateDraggedImageAnchor(offsetX, offsetY)
    {
        let fixedPosX = offsetX + (fixedWidth / 2) - canvasOffset.left;
        let fixedPosY = offsetY + (fixedHeight / 2) - canvasOffset.top;

        $("#input-image_x").val(fixedPosX);
        $("#input-image_y").val(fixedPosY);

        $("#anchor-image").css("width",fixedWidth + "px");
        $("#anchor-image").css("height",fixedHeight + "px");
        updateImage();
    }
    function updateImageAnchor()
    {
        let fixedPosX = imagePositionX - (fixedWidth / 2);
        let fixedPosY = imagePositionY - (fixedHeight / 2);

        $("#anchor-image").css("top",fixedPosY + "px");
        $("#anchor-image").css("left",fixedPosX + "px");

        $("#anchor-image").css("width",fixedWidth + "px");
        $("#anchor-image").css("height",fixedHeight + "px");
        updateImage();
    }
    function updateDraggedTextAnchor(targetText, offsetX, offsetY ,textLength, fSize, lSpacing , bSize, targetPosX, targetPosY, targetAnchor)
    {
        let height = (textLength * fSize) + ((textLength - 1) * lSpacing) + (bSize * 4);
        let posX = offsetX + (bSize * 2) + (fSize / 2) - canvasOffset.left;
        let posY = offsetY + height / 2 - canvasOffset.top;

        $(targetPosX).val(posX);
        $(targetPosY).val(posY);

        //resize the anchor
        let width = fSize + (bSize * 4);
        $(targetAnchor).css("width",width + "px");
        $(targetAnchor).css("height",height + "px");
        updateText(targetAnchor, targetText);
    }
    function updateTextAnchor()
    {
        let textHeight = (textA.length * fontSize) + ((textA.length - 1) * spacing) + (borderSize * 4);
        let textHeightLower = (textB.length * fontSizeLower) + ((textB.length - 1) * spacingLower) + (borderSizeLower * 4);   
        let posX = textPositionX - (borderSize * 2) - (fontSize / 2);
        let posXLower = textPositionXLower - (borderSizeLower * 2) - (fontSizeLower / 2);
        let posY = textPositionY - textHeight / 2;
        let posYLower = textPositionYLower - textHeightLower / 2;
        let width = fontSize + (borderSize * 4);
        let widthLower = fontSizeLower + (borderSizeLower * 4);
        
        let height = (textA.length * fontSize) + ((textA.length - 1) * spacing) + (borderSize * 4);
        let heightLower = (textB.length * fontSizeLower) + ((textB.length - 1) * spacingLower) + (borderSizeLower * 4);

        $("#anchor-text-upper").css("top",posY + "px");
        $("#anchor-text-lower").css("top",posYLower + "px");
        $("#anchor-text-upper").css("left",posX + "px");
        $("#anchor-text-lower").css("left",posXLower + "px");

        //resize the anchor
        $("#anchor-text-upper").css("width",width + "px");
        $("#anchor-text-lower").css("width",widthLower + "px");
        $("#anchor-text-upper").css("height",height + "px");
        $("#anchor-text-lower").css("height",heightLower + "px");

        updateText("#anchor-text-upper", textA);
        updateText("#anchor-text-lower", textB);
    }
    function updateText(targerAnchor, targetText)
    {
        $(targerAnchor).prop("hidden", isBlank(targetText) ? true : false);
        //$("#anchor-text-upper").prop("hidden", isBlank(textA) ? true : false);
    }
    function updateImage()
    {
        $("#anchor-image").prop("hidden", imageVisible ? false : true);
    }

    $("#select-color-text").on("change",
        function()
        {
            updateTextColors();
            updateVariables();
            //Update preview image
            updateCanvas();
        }
    );
    function updateTextColors()
    {
        let colorFont = document.getElementById("select-color-text");
        let r,g,b;

        //Text color
        switch(colorFont.value)
        {
            case "黒":
                r = 0;
                g = 0;
                b = 0;
                break;
            case "赤":
                r = 255;
                g = 0;
                b = 0;
                break;
            case "緑":
                r = 0;
                g = 255;
                b = 0;
                break;
            case "青":
                r = 0;
                g = 0;
                b = 255;
                break;
        }

        $("#input-color-text-r").val(r);
        $("#input-color-text-g").val(g);
        $("#input-color-text-b").val(b);
        $("#input-color-text_lower-r").val(r);
        $("#input-color-text_lower-g").val(g);
        $("#input-color-text_lower-b").val(b);
    }

    $("#button-export").on("click",
        function()
        {
            exportImageToFile();
        }
    );

    function updateVariables()
    {
        textA = $("#input-text_a").val();
        textB = $("#input-text_b").val();
    
        bgR = parseInt($("#input-color-bg-r").val());
        bgG = parseInt($("#input-color-bg-g").val());
        bgB = parseInt($("#input-color-bg-b").val());
    
        bgBorderR = parseInt($("#input-color-bg-border-r").val());
        bgBorderG = parseInt($("#input-color-bg-border-g").val());
        bgBorderB = parseInt($("#input-color-bg-border-b").val());
    
        fontR = parseInt($("#input-color-text-r").val());
        fontG = parseInt($("#input-color-text-g").val());
        fontB = parseInt($("#input-color-text-b").val());
    
        fontRLower = parseInt($("#input-color-text_lower-r").val());
        fontGLower = parseInt($("#input-color-text_lower-g").val());
        fontBLower = parseInt($("#input-color-text_lower-b").val());
    
        fontBorderR = parseInt($("#input-color-text_border-r").val());
        fontBorderG = parseInt($("#input-color-text_border-g").val());
        fontBorderB = parseInt($("#input-color-text_border-b").val());
    
        fontBorderLowerR = parseInt($("#input-color-text_border_lower-r").val());
        fontBorderLowerG = parseInt($("#input-color-text_border_lower-g").val());
        fontBorderLowerB = parseInt($("#input-color-text_border_lower-b").val());
    
        fontSize = parseInt($("#input-font_size").val());
        fontSizeLower = parseInt($("#input-font_size_lower").val());
        fontSize = clamp(fontSize ,minFontSize, maxFontSize);
        fontSizeLower = clamp(fontSizeLower ,minFontSize, maxFontSize);

        textPositionX = parseInt($("#input-text_x").val());
        textPositionXLower = parseInt($("#input-text_x_lower").val());
    
        textPositionY = parseInt($("#input-text_y").val());
        textPositionYLower = parseInt($("#input-text_y_lower").val());
    
        spacing = parseInt($("#input-spacing").val());
        spacingLower = parseInt($("#input-spacing_lower").val());
    
        borderSize = parseInt($("#input-border").val());
        borderSizeLower = parseInt($("#input-border_lower").val());
        
        isBold = $("#input-bold").prop("checked");
        isBoldLower = $("#input-bold_lower").prop("checked");

        isItalic = $("#input-italic").prop("checked");
        isItalicLower = $("#input-italic_lower").prop("checked");
        
        imagePositionX = parseInt($("#input-image_x").val());
        imagePositionY = parseInt($("#input-image_y").val());
        imageSize = parseInt($("#input-image_size").val());

        canvasOffset = $("#canvas-export").offset();

        imageWidth = isCustomImage ? customImage.width : images[selectedImageNum].width;
        imageHeight = isCustomImage ? customImage.height : images[selectedImageNum].height;

        let sizeRatio100 = imageSize / 100;
        let widthTo100 = 100 / imageWidth;
        fixedWidth = imageWidth * sizeRatio100 * widthTo100;
        fixedHeight = imageHeight * sizeRatio100 * widthTo100;
    }

    function updateCanvas()
    {
        drawBackground(bgR,bgG,bgB,bgBorderR,bgBorderG,bgBorderB, ctx);
        drawDecoratedText(textA, textPositionX, textPositionY, fontR, fontG, fontB, fontSize, spacing, borderSize, fontBorderR, fontBorderG, fontBorderB, true, isBold, isItalic, fontName, ctx);
        drawDecoratedText(textB, textPositionXLower, textPositionYLower, fontRLower, fontGLower, fontBLower, fontSizeLower, spacingLower, borderSizeLower, fontBorderLowerR, fontBorderLowerG, fontBorderLowerB, true, isBoldLower, isItalicLower, fontNameLower, ctx);
        
        let fixedPosX = imagePositionX - (fixedWidth / 2);
        let fixedPosY = imagePositionY - (fixedHeight / 2);

        if(imageVisible)
            drawImage(isCustomImage ? customImage : images[selectedImageNum], ctx, fixedPosX, fixedPosY, fixedWidth, fixedHeight);
    }

    function drawBackground(colorR, colorG, colorB, bR, bG, bB, targetCtx)
    {
        //fill background 1
        targetCtx.fillStyle = "rgb(" + bR + "," + bG + "," + bB + ")";
        targetCtx.fillRect(0,0,104,290); 

        //fill background 2
        targetCtx.fillStyle = "rgb(" + colorR + "," + colorG + "," + colorB + ")";
        targetCtx.fillRect(8,8,88,274);
    }

    function drawDecoratedText(text ,
        posX, posY, 
        colorR, colorG, colorB, 
        fSize, 
        lSpacing, 
        bSize,
        borderR, borderG, borderB,
        isBorder,
        bold,
        italic,
        fName, 
        targetCtx,
        )
    {
        if(text.length > 5)
        {
            text = text.substring(0,5);
        }

        //Get metrics data
        let bs = bSize;
        let textHeight = (fSize * text.length) + (bs * 2) + (lSpacing * (text.length - 1));
        let textPosY = posY - (textHeight / 2) + bs;

        //fill buffer
        ctxT.clearRect(0,0,canvasT.width,canvasT.height);

        //Slice text and fill text (1)
        // Fill text
        drawText(text, ctxT, posX, textPosY, 255, 255, 255, fSize, lSpacing ,bold, italic, fName);

        // Generate Bitmap data
        const textImageData = ctxT.getImageData(0,0,canvasT.width,canvasT.height);
        const textImageArray = textImageData.data;

        // Grow image
        if(isBorder)
        {
            for(let i = 0; i < textImageArray.length; i += 4)
            {
                //draw circle for ctx
                if(textImageArray[i + 3] > 0)
                {
                    let currentPos = (i / 4);

                    let xPos = Math.floor(currentPos % canvasT.width);
                    let yPos = Math.floor(currentPos / canvasT.width);

                    targetCtx.beginPath();
                    targetCtx.arc(xPos, yPos, bs * 2,0, Math.PI * 2, false);
                    targetCtx.fillStyle = "rgb(" + borderR + "," + borderG + "," + borderB + ")";
                    targetCtx.fill();
                }
            }            
        }

        //Slice text and fill text (2)
        drawText(text, targetCtx, posX, textPosY, colorR, colorG, colorB, fSize, lSpacing, bold, italic, fName);
        
        //exportImageToFile();
    }

    function drawText(text, ctx, posX, posY, colorR, colorG, colorB, fSize, lSpacing, bold, italic, fName)
    {
        let decorations = bold ? "bold ": "";
        decorations += italic ? "italic ": " ";

        ctx.font = decorations + fSize + "px " + fName;
        ctx.textAlign = "center";
        ctx.fillStyle = "rgb(" + colorR + "," + colorG + "," + colorB + ")";

        for(let i = 0; i < text.length;i++)
        {
            ctx.fillText(text[i], posX, posY + ((lSpacing + fSize) * i) + fSize);
        }
    }

    function drawImage(img, targetCtx, posX, posY, width, height)
    {
        targetCtx.drawImage(img ,posX ,posY ,width ,height);
    }

    function exportImageToFile()
    {
        let scaleFactor = 6.62068;
        canvasU.width = 688; 
        canvasU.height = 1920; 
        ctxU.scale(scaleFactor,scaleFactor);
        drawBackground(bgR,bgG,bgB,bgBorderR,bgBorderG,bgBorderB, ctxU);
        drawDecoratedText(textA, textPositionX, textPositionY, fontR, fontG, fontB, fontSize, spacing, borderSize, fontBorderR, fontBorderG, fontBorderB, true, isBold, isItalic, fontName, ctxU);
        drawDecoratedText(textB, textPositionXLower, textPositionYLower, fontRLower, fontGLower, fontBLower, fontSizeLower, spacingLower, borderSizeLower, fontBorderLowerR, fontBorderLowerG, fontBorderLowerB, true, isBoldLower, isItalicLower, fontNameLower, ctxU);
        let fixedPosX = imagePositionX - (fixedWidth / 2);
        let fixedPosY = imagePositionY - (fixedHeight / 2);
        if(imageVisible)
            drawImage(isCustomImage ? customImage : images[selectedImageNum], ctxU, fixedPosX, fixedPosY, fixedWidth, fixedHeight);
        
        const dataURL = canvasU.toDataURL("image/jpeg", 1);
        const link = document.createElement("a");
        link.href = dataURL;
        link.download = "image.jpg";
        link.click();
    }

    function initRewinds()
    {
        rewinds = [];
        currentRewindNum = 0;
    }

    function addRewind(operation, data)
    {

        if(currentRewindNum >= rewinds.length - 1)
        {

            //if the current pos is in the top of rewinds
            //shift the overflown item
            if(rewinds.length >= maxRewindCount)
            {
                rewinds.shift();
            }

            //push the new item 
            rewinds.push(new Rewind(operation, data));

            //rewrite currentRewindNum
            currentRewindNum = rewinds.length - 1;
        }
        else
        {
            //if the current pos is NOT in the top of rewinds
            //pop rewind items over the current position
            let oldLength = rewinds.length;

            for(let i = currentRewindNum + 1; i < oldLength; i++)
            {
                rewinds.pop();
            }

            //push the new item 
            rewinds.push(new Rewind(operation, data));

            //rewrite currentRewindNum
            currentRewindNum = rewinds.length - 1;
        }

    }

    function undoRewind()
    {
        if(currentRewindNum > 0)
        {
            for(let i = 0;i < 2; i++)
            {
                currentRewindNum = clamp(currentRewindNum - 1 ,0, rewinds.length - 1);
                applyRewindAction();    
            }
        }

    }

    function redoRewind()
    {
        let shiftRewind = false;

        if(currentRewindNum < rewinds.length)
        {
            if(currentRewindNum == 0 && rewinds.length > 2)
            {
                shiftRewind = true;
            }

            for(let i = 0;i < 2; i++)
            {
                currentRewindNum = clamp(currentRewindNum + 1 ,0, rewinds.length - 1);
                applyRewindAction();
            }

            if(shiftRewind)
            {
                currentRewindNum = clamp(currentRewindNum - 1 ,0, rewinds.length - 1);
            }
        }

    }

    function applyRewindAction()
    {
        let data = rewinds[currentRewindNum].data;
        let temp;

        switch(rewinds[currentRewindNum].operation)
        {
            case Operation.Initialize:
                $("#input-text_a").val("開運");
                $("#input-font_size").val(55);
                $("#input-spacing").val(-8);
                $("#input-text_x").val(52);
                $("#input-text_y").val(58);
                $("#input-border").val(3);
                $("#input-bold").prop("checked",true);
                $("#input-italic").prop("checked",false);
                $("#select-font-text").val("衡山毛筆フォント");
                $("#input-color-text-r").val(0);
                $("#input-color-text-g").val(0);
                $("#input-color-text-b").val(0);
                $("#input-color-text_border-r").val(255);
                $("#input-color-text_border-g").val(255);
                $("#input-color-text_border-b").val(255);
                
                $("#input-text_b").val("招福");
                $("#input-font_size_lower").val(55);
                $("#input-spacing_lower").val(-8);
                $("#input-text_x_lower").val(52);
                $("#input-text_y_lower").val(222);
                $("#input-border_lower").val(3);
                $("#input-bold_lower").prop("checked",true);
                $("#input-italic_lower").prop("checked",false);
                $("#select-font-text_lower").val("衡山毛筆フォント");
                $("#input-color-text_lower-r").val(0);
                $("#input-color-text_lower-g").val(0);
                $("#input-color-text_lower-b").val(0);
                $("#input-color-text_border_lower-r").val(255);
                $("#input-color-text_border_lower-g").val(255);
                $("#input-color-text_border_lower-b").val(255);

                $("#select-image").val("千万両");
                $("#input-image_x").val(52);
                $("#input-image_y").val(145);
                $("#input-image_size").val(60);

                $("#input-color-bg-r").val(255);
                $("#input-color-bg-g").val(0);
                $("#input-color-bg-b").val(0);
                $("#input-color-bg-border-r").val(0);
                $("#input-color-bg-border-g").val(0);
                $("#input-color-bg-border-b").val(0);
                $("#select-color-bg").val("赤");
                $("#select-color-text").val("黒");

                $("#radio-patterns-1").prop("checked",true);
                $("#radio-patterns-2").prop("checked",false);
                $("#radio-patterns-3").prop("checked",false);

                break;
            case Operation.UpperText:
                $("#input-text_a").val(data);
                break;
            case Operation.UpperFontSize:
                $("#input-font_size").val(data);
                break;
            case Operation.UpperLetterSpacing:
                $("#input-spacing").val(data);
                break;
            case Operation.UpperX:
                $("#input-text_x").val(data);
                break;
            case Operation.UpperY:
                $("#input-text_y").val(data);
                break;
            case Operation.UpperBorderTickness:
                $("#input-border").val(data);
                break;
            case Operation.UpperFontBold:
                $("#input-bold").prop("checked",data);
                break;
            case Operation.UpperFontItalic:
                $("#input-italic").prop("checked",data);
                break;
            case Operation.UpperFontType:
                $("#select-font-text").val(data);
                break;
            case Operation.UpperTextColorR:
                $("#input-color-text-r").val(data);
                break;
            case Operation.UpperTextColorG:
                $("#input-color-text-g").val(data);
                break;
            case Operation.UpperTextColorB:
                $("#input-color-text-b").val(data);
                break;
            case Operation.UpperBorderColorR:
                $("#input-color-text_border-r").val(data);
                break;
            case Operation.UpperBorderColorG:
                $("#input-color-text_border-g").val(data);
                break;
            case Operation.UpperBorderColorB:
                $("#input-color-text_border-b").val(data);
                break;
            case Operation.LowerText:
                $("#input-text_b").val(data);
                break;
            case Operation.LowerFontSize:
                $("#input-font_size_lower").val(data);
                break;
            case Operation.LowerLetterSpacing:
                $("#input-spacing_lower").val(data);
                break;
            case Operation.LowerX:
                $("#input-text_x_lower").val(data);
                break;
            case Operation.LowerY:
                $("#input-text_y_lower").val(data);
                break;
            case Operation.LowerBorderTickness:
                $("#input-border_lower").val(data);
                break;
            case Operation.LowerFontBold:
                $("#input-bold_lower").prop("checked",data);
                break;
            case Operation.LowerFontItalic:
                $("#input-italic_lower").prop("checked",data);
                break;
            case Operation.LowerFontType:
                $("#select-font-text_lower").val(data);
                break;
            case Operation.LowerTextColorR:
                $("#input-color-text_lower-r").val(data);
                break;
            case Operation.LowerTextColorG:
                $("#input-color-text_lower-g").val(data);
                break;
            case Operation.LowerTextColorB:
                $("#input-color-text_lower-b").val(data);
                break;
            case Operation.LowerBorderColorR:
                $("#input-color-text_border_lower-r").val(data);
                break;
            case Operation.LowerBorderColorG:
                $("#input-color-text_border_lower-g").val(data);
                break;
            case Operation.LowerBorderColorB:
                $("#input-color-text_border_lower-b").val(data);
                break;
            case Operation.ImageType:
                $("#select-image").val(data);
                break;
            case Operation.ImageX:
                $("#input-image_x").val(data);
                break;
            case Operation.ImageY:
                $("#input-image_y").val(data);
                break;
            case Operation.ImageSize:
                $("#input-image_size").val(data);
                break;
            case Operation.BGColorR:
                $("#input-color-bg-r").val(data);
                break;
            case Operation.BGColorG:
                $("#input-color-bg-g").val(data);
                break;
            case Operation.BGColorB:
                $("#input-color-bg-b").val(data);
                break;
            case Operation.BGBorderColorR:
                $("#input-color-bg-border-r").val(data);
                break;
            case Operation.BGBorderColorG:
                $("#input-color-bg-border-g").val(data);
                break;
            case Operation.BGBorderColorB:
                $("#input-color-bg-border-b").val(data);
                break;
            case Operation.DragUpper:
                temp = data.split(",");
                $("#input-text_x").val(temp[0]);
                $("#input-text_y").val(temp[1]);
                break;
            case Operation.DragLower:
                temp = data.split(",");
                $("#input-text_x_lower").val(temp[0]);
                $("#input-text_y_lower").val(temp[1]);
                break;
            case Operation.DragImage:
                temp = data.split(",");
                $("#input-image_x").val(temp[0]);
                $("#input-image_y").val(temp[1]);
                break;
        }

        updateVariables();
        updateCanvas();
        updateTextAnchor();
        updateImageAnchor();
    }

    function registerRewindBefore(operation, data)
    {
        rewindBefore = new Rewind(operation, data);
    }

    function checkStateAndAddRewind(operation, data)
    {
        //Isnt current state same as rewindbefore?
        if(data == rewindBefore.data)
        {
            //not register a rewind
        }
        else
        {

            if(currentRewindNum == 0)
            {
                //Clear all rewind data
                initRewinds();
            }

            //register a rewind
            addRewind(rewindBefore.operation, rewindBefore.data);
            addRewind(operation, data);
        }
    }

    function clamp(value ,min, max)
    {
        return Math.min(Math.max(value, min), max)
    }

    function isBlank(str)
    {
        return (!str || str.trim() === '');
    }
});