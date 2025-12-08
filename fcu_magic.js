
var fcuTotalTasks = 0;
var fcuTotalPoints = 0;

document.fcuconfig={
    "slots": {
        "active_id": "slot_0",
        "active_idx": 0,
        "levels": [3],
        "names": ['-'],
        "todotables": [],
    },
    "filter": {
        "include": "",
        "exclude": "Buy,Boost,Dead,Turf,Random",
        "minPts": 150,
    },
    "settings": {
        "show_fculist": true,
        "show_todolist": true,
    }
}

function restore_config() {
    if (!restore_config.restored) {
        restore_config.restored = true;

        //Reconstruct config by applying saved values over default values
        var fcuconfig_loaded = JSON.parse( localStorage.getItem('fcuconfig')||"{}" );
        var fcuconfig_new = {};
        Object.keys(fcuconfig_loaded).forEach(function(e){
            document.fcuconfig[e] = Object.assign({}, document.fcuconfig[e], fcuconfig_loaded[e]);
        })
        //document.fcuconfig = fcuconfig_new;

        save_config();
    }
}

//Store configuration to localStorage. 
//Include rate limit to reduce unnecessary object stringification to JSON
function save_config() {
    if (!save_config.timeoutId) {
        //Save right away
        localStorage.setItem('fcuconfig', JSON.stringify(document.fcuconfig));
    } else {
        //Time still running: request save
        save_config.saveAgain = true;
    }
    //Start timer for rate limiting
    save_config.timeoutId = setTimeout(function(){
        save_config.timeoutId = null; 
        if ( save_config.saveAgain ) {
            //If there was a request: save again
            localStorage.setItem('fcuconfig', JSON.stringify(document.fcuconfig));
        };
        save_config.saveAgain = null;
    }, 100);
}

function initMinMaxSlider(idSuffix, dataList, dataListIdx) {

    function controlFromInput(fromSlider, fromInput, toInput, controlSlider, idSuffix) {
        const [from, to] = getParsed(fromInput, toInput);
        fillSlider(fromInput, toInput, '#C6C6C6', '#25daa5', controlSlider);
        if (from > to) {
            fromSlider.value = to;
            fromInput.value = to;
        } else {
            fromSlider.value = from;
        }
        
        document.fcuconfig.filter["min"+idSuffix] = fromInput.value;
        save_config();
        updateDataTable();
    }
        
    function controlToInput(toSlider, fromInput, toInput, controlSlider, idSuffix) {
        const [from, to] = getParsed(fromInput, toInput);
        fillSlider(fromInput, toInput, '#C6C6C6', '#25daa5', controlSlider);
        setToggleAccessible(toInput, toSlider);
        if (from <= to) {
            toSlider.value = to;
            toInput.value = to;
        } else {
            toInput.value = from;
        }
        
        document.fcuconfig.filter["max"+idSuffix] = fromInput.value;
        save_config();
        updateDataTable();
    }

    function controlFromSlider(fromSlider, toSlider, fromInput, idSuffix) {
        const [from, to] = getParsed(fromSlider, toSlider);
        fillSlider(fromSlider, toSlider, '#C6C6C6', '#25daa5', toSlider);
        if (from > to) {
            fromSlider.value = to;
            fromInput.value = to;
        } else {
            fromInput.value = from;
        }
    
        document.fcuconfig.filter["min"+idSuffix] = fromInput.value;
        save_config();
        updateDataTable();
    }

    function controlToSlider(fromSlider, toSlider, toInput, idSuffix) {
        const [from, to] = getParsed(fromSlider, toSlider);
        fillSlider(fromSlider, toSlider, '#C6C6C6', '#25daa5', toSlider);
        setToggleAccessible(toSlider, toSlider);
        if (from <= to) {
            toSlider.value = to;
            toInput.value = to;
        } else {
            toInput.value = from;
            toSlider.value = from;
        }

        document.fcuconfig.filter["max"+idSuffix] = toInput.value;
        save_config();
        updateDataTable();
    }

    function getParsed(currentFrom, currentTo) {
    const from = parseInt(currentFrom.value, 10);
    const to = parseInt(currentTo.value, 10);
    return [from, to];
    }

    function fillSlider(from, to, sliderColor, rangeColor, controlSlider) {
        const rangeDistance = to.max-to.min;
        const fromPosition = from.value - to.min;
        const toPosition = to.value - to.min;
        controlSlider.style.background = `linear-gradient(
        to right,
        ${sliderColor} 0%,
        ${sliderColor} ${(fromPosition)/(rangeDistance)*100}%,
        ${rangeColor} ${((fromPosition)/(rangeDistance))*100}%,
        ${rangeColor} ${(toPosition)/(rangeDistance)*100}%, 
        ${sliderColor} ${(toPosition)/(rangeDistance)*100}%, 
        ${sliderColor} 100%)`;
    }

    function setToggleAccessible(currentTarget, toSlider) {
    if (Number(currentTarget.value) <= 0 ) {
        toSlider.style.zIndex = 2;
    } else {
        toSlider.style.zIndex = 0;
    }
    }

    function getMinMax(list, index) {
        listMin = Number.POSITIVE_INFINITY;
        listMax = Number.NEGATIVE_INFINITY;
        list.forEach(function(e){
            if (listMin > Number(e[index]) ) {
                listMin = Number(e[index]);
            }
            if (listMax < Number(e[index]) ) {
                listMax = Number(e[index]);
            }
        });
        return [listMin,listMax];
    }

    function setMinMax(slider, minmax, value) {
        slider.min = minmax[0];
        slider.max = minmax[1];
        slider.value = value;
    }

    function updateDataTable() {
        if (!updateDataTable.timeoutId) {
            fcutable.draw();
        }
        updateDataTable.timeoutId = setTimeout(()=>{updateDataTable.timeoutId = null; fcutable.draw();}, 100);
    }

    const fromSlider = document.querySelector('#fromSlider'+idSuffix);
    const toSlider = document.querySelector('#toSlider'+idSuffix);
    const fromInput = document.querySelector('#fromInput'+idSuffix);
    const toInput = document.querySelector('#toInput'+idSuffix);

    minmax = getMinMax(dataList, dataListIdx);

    setMinMax(fromSlider, minmax, minmax[0]);
    setMinMax(toSlider,   minmax, minmax[1]);
    setMinMax(fromInput,  minmax, minmax[0]);
    setMinMax(toInput,    minmax, minmax[1]);
    
    min = document.fcuconfig.filter['min'+idSuffix];
    max = document.fcuconfig.filter['max'+idSuffix];
    if (min) {
        fromSlider.value = min;
        fromInput.value = min;
    }
    if (max) {
        toSlider.value = max;
        toInput.value = max;
    }
    
    fillSlider(fromSlider, toSlider, '#C6C6C6', '#25daa5', toSlider);
    setToggleAccessible(toSlider, toSlider);
    
    fromSlider.oninput = () => controlFromSlider(fromSlider, toSlider, fromInput, idSuffix);
    toSlider.oninput = () => controlToSlider(fromSlider, toSlider, toInput, idSuffix);
    fromInput.oninput = () => controlFromInput(fromSlider, fromInput, toInput, toSlider, idSuffix);
    toInput.oninput = () => controlToInput(toSlider, fromInput, toInput, toSlider, idSuffix);
}

function initTextFilters() {
    const textFilterElm = document.querySelector('#textIncludeFilter');
    if(document.fcuconfig.filter.include) {
        textFilterElm.value = document.fcuconfig.filter.include;
    }
    textFilterElm.oninput = () => {
        s = document.querySelector('#fculist_wrapper .dt-input');
        document.fcuconfig.filter.include = textFilterElm.value;
        save_config();

        s.value = textFilterElm.value; 
        s.dispatchEvent(new Event('input', { bubbles: true }));
    };

    const textExFilter = document.querySelector('#textExcludeFilter');
    if(document.fcuconfig.filter.exclude) {
        textExFilter.value = document.fcuconfig.filter.exclude;
    }
    textExFilter.oninput = () => {
        document.fcuconfig.filter.exclude = textExFilter.value || " ";
        save_config();

        fcutable.draw();
    };
}
function initFcuLevelChange() {
    const fcuLevelSelectElm = document.querySelector("#fcuLevel");

    //Register change handler
    fcuLevelSelectElm.addEventListener("change", function (e) {
        //console.log(e);
        //console.log(e.srcElement.selectedOptions[0].value, e.srcElement.selectedOptions[0].dataset.points, e.srcElement.selectedOptions[0].dataset.level);

        const fcuTotalTasksElm = document.querySelector("#fcuTotalTasks");
        const fcuTotalPointsElm = document.querySelector("#fcuTotalPoints");

        fcuTotalTasks = e.srcElement.selectedOptions[0].value;
        fcuTotalPoints = e.srcElement.selectedOptions[0].dataset.points;

        fcuTotalTasksElm.innerText = fcuTotalTasks + ' + 1';
        fcuTotalPointsElm.innerText = fcuTotalPoints;

        document.fcuconfig.slots.levels[document.fcuconfig.slots.active_idx] = e.srcElement.selectedIndex;
        save_config();
    
        //Table may not be initialized yet
        if (todotable) {
            todotable.draw(false);
        }
    });

    //Restore stored values
    fcuLevelSelectElm.selectedIndex = document.fcuconfig.slots.levels[document.fcuconfig.slots.active_idx];
    fcuLevelSelectElm.dispatchEvent(new Event('change'));
}

function initSlots() {

    const accountNameElm = document.querySelector('#accountName');
    const fcuLevelSelectElm = document.querySelector("#fcuLevel");
    const slotBoxElm = document.querySelector("#slots");
    const addSlotBtn = document.querySelector("#add_slot");
    const removeSlotBtn = document.querySelector("#remove_slot");
    const resetSlotBtn = document.querySelector("#reset");

    function inputName() {
        document.fcuconfig.slots.names[document.fcuconfig.slots.active_idx] = accountNameElm.value;
        save_config();
    
        document.querySelector(".slot_active span.name").innerText = accountNameElm.value;
    }

    function addSlotElm(idx, active) {
        li = document.createElement('li');
        li.id = "slot_"+idx;
        li.innerHTML = 'Acc: '+(idx+1)+': <span class="name"> '+(document.fcuconfig.slots.names[idx]||'-')+' </span> &nbsp; <input type="button" data-slot="'+idx+'" value="activate"/>';
        if (active) {
            li.classList.add("slot_active");
        }
        slotBoxElm.appendChild(li);
        li.querySelector("input").onclick = selectSlot;
    }

    function addSlot() {
        document.fcuconfig.slots.names.push("-");
        document.fcuconfig.slots.levels.push(3);
        save_config();

        addSlotElm(document.fcuconfig.slots.names.length-1);
    }

    function removeSlot() {
        if (document.fcuconfig.slots.names.length == 1) {
            return;
        }
        document.fcuconfig.slots.names.pop();
        document.fcuconfig.slots.levels.pop();
        document.fcuconfig.slots.todotables.pop();
        save_config();

        document.querySelector("#slot_"+document.fcuconfig.slots.names.length).remove();
        if (document.fcuconfig.slots.active_idx >= document.fcuconfig.slots.names.length) {
            document.querySelector("#slot_"+(document.fcuconfig.slots.names.length-1)+" input").click()
        }
    }

    function resetSlot() {
        var l = localStorage.getItem('fcuconfig').length;
        localStorage.removeItem('fcuconfig');
        alert("Local Data removed!\nClose the page now or reload for a fresh start.\nIf you change anything on this page now, local data will automatically be restored.");
    }

    function selectSlot(e){
        document.fcuconfig.slots.active_idx = parseInt(e.srcElement.dataset.slot);
        document.fcuconfig.slots.active_id = "slot_"+(document.fcuconfig.slots.active_idx);
        save_config();

        //Following code was a pain to get right.
        //Now we will simply reload when doing a slot change
        window.location.reload();
        return;

        /*
        var activeSlotElm = document.querySelector(".slot_active")
        if (activeSlotElm) {
            activeSlotElm.classList.remove("slot_active");
        }
        e.srcElement.parentElement.classList.add("slot_active");
        accountNameElm.value = document.fcuconfig.slots.names[document.fcuconfig.slots.active_idx] || '-';

        //Re-Create todolist from scratch ..
        todotable_teardown = true;
        todotable.destroy(true);

        t = document.createElement("table");
        t.id = "todolist";
        t.classList.add("display");
        t.classList.add("fcuList");
        t.width = "50%";
        t.innerHTML = todotable_innerhtml;
        
        opts = document.querySelector("#todolist_options");
        opts.after(t);
        todotable_teardown = false;

        initTodoTable();

        fcuLevelSelectElm.selectedIndex = document.fcuconfig.slots.levels[document.fcuconfig.slots.active_idx]
        fcuLevelSelectElm.dispatchEvent(new Event('change'));
        */
    }

    //Start of code initSlots()

    if (document.fcuconfig.slots.active_idx >= document.fcuconfig.slots.names.length) {
        document.fcuconfig.slots.active_idx = 0;
    }
    document.fcuconfig.slots.active_id = "slot_"+(document.fcuconfig.slots.active_idx);
    save_config();

    accountNameElm.value = document.fcuconfig.slots.names[document.fcuconfig.slots.active_idx]||'-';
    accountNameElm.oninput = inputName;
    
    i=0;
    while(i<document.fcuconfig.slots.names.length) {
        addSlotElm(i, (i == document.fcuconfig.slots.active_idx));
        i++;
    }

    addSlotBtn.addEventListener("click", addSlot);
    removeSlotBtn.addEventListener("click", removeSlot);
    resetSlotBtn.addEventListener("click", resetSlot);
}



var fcutable, todotable, todotable_innerhtml, todotable_teardown = false;

function initFcuTable() {
    fcutable = new DataTable('#fculist', {
        columns: [
            { title: 'Title',
                render: (data, type, row) => {let str = '<span><img src="img/'+(row[0]+' '+row[5]).replace(/[\s-]+/g, '_').toLowerCase()+'.png"  onerror="console.log(\'missing img: \',this.src);this.src=\'img/placeholder.png\'" />' + data + "</span>"; return str;}
             },
            { title: 'Objective' },
            { title: 'Points Earned' },
            { title: 'Time [hours]' },
            { title: 'Notes/Tips' },
            { title: 'Color', visible: false, defaultContent: '' },
            { title: 'Add', defaultContent: '<button>+</button>' },
        ],
        layout: {
            topStart: 'info',
            topEnd: 'search',
            bottomStart: 'info',
            bottomEnd: 'paging'
        },
        data: fcuTasksJSON,
        paging: false,
/*       "columnDefs": [
        {
            targets: 5,
            visible: false
        }
        ],
*/        createdRow: function (row, data, dataIndex) {
            if (data[5]) {
                $(row).addClass('highlight_'+data[5]);
            }
        }
    });

    //Add task to todo list by clicking '+'
    fcutable.on('click', 'button', function (e) {
        let row = fcutable.row(e.target.closest('tr'));
        let data = row.data();
        let index = row.index();
        
        data[6] = false;

        todotable.row.add(data);
        todotable.draw();
    });
    
    fcutable.search.fixed('range', function (searchStr, data, index) {
        
        // Points
        var minPts = parseInt(document.querySelector('#fromSliderPts').value, 10);
        var maxPts = parseInt(document.querySelector('#toSliderPts').value, 10);
        var pts = parseFloat(data[2]) || 0; // use data for the age column
    
        if (!(
            (isNaN(minPts) && isNaN(maxPts)) ||
            (isNaN(minPts) && pts <= maxPts) ||
            (minPts <= pts && isNaN(maxPts)) ||
            (minPts <= pts && pts <= maxPts)
        )) {
            return false;
        }

        // Hours
        var minHrs = parseInt(document.querySelector('#fromSliderHrs').value, 10);
        var maxHrs = parseInt(document.querySelector('#toSliderHrs').value, 10);
        var hrs = parseFloat(data[3]) || 0; // use data for the age column
    
        if (!(
            (isNaN(minHrs) && isNaN(maxHrs)) ||
            (isNaN(minHrs) && hrs <= maxHrs) ||
            (minHrs <= hrs && isNaN(maxHrs)) ||
            (minHrs <= hrs && hrs <= maxHrs)
        )) {
            return false;
        }
        
        // Text include
        //Include is implemented by Datatable itself

        // Text exclude
        var exTexts = document.querySelector('#textExcludeFilter').value.match(/[^\s,;]+[^,;]*[^\s,;]/g);
        if (exTexts && exTexts.length>0) {
            res = false;
            exTexts.forEach(exText => {
                data.forEach(dataCell => {res = res || String(dataCell).includes(exText.trim());});
            });
            if (res) return false;
        }
        
        return true;
    });
    
    //Boot text filter
    document.querySelector('#textIncludeFilter').dispatchEvent(new Event('input', { bubbles: true }));
    
    fcutable.draw();
}

function initTodoTable() {

    todotable = new DataTable('#todolist', {
        columns: [
            { title: 'Title',
                render: (data, type, row) => {let str = '<span><img src="img/'+(row[0]+' '+row[5]).replace(/[\s-]+/g, '_').toLowerCase()+'.png"  onerror="console.log(\'missing img: \',this.src);this.src=\'img/placeholder.png\'" />' + data + "</span>"; return str;}
             },
            { title: 'Objective' },
            { title: 'Points Earned' },
            { title: 'Time [hours]' },
            { title: 'Notes/Tips', visible: false },
            { title: 'Color', visible: false, defaultContent: '' },
            { title: 'Done', defaultContent: '<input type="checkbox" value="Done"/>', 
            render: (data, type, row) => {let str = '<input type="checkbox" '+(data?'checked="checked"':'')+'" />'; return str;} },
            { title: 'Remove', defaultContent: '<button>-</button>' },
        ],
        ordering: false,
        layout: {
            topStart: 'info',
            topEnd: 'search',
            bottomStart: 'info',
            bottomEnd: 'paging'
        },
        //data: [['Challenge', 'Finished one of your three FCU challenges', '350', 0, '','gold','','']],
        paging: false,
/*       "columnDefs": [
        {
            targets: 5,
            visible: false
        }
        ],
*/        createdRow: function (row, data, dataIndex) {
            if (data[5]) {
                $(row).addClass('highlight_'+data[5]);
            }
        },
        footerCallback: function (row, data, start, end, display) {
            let api = this.api();
    
            // Remove the formatting to get integer data for summation
            let intVal = function (i) {
                return typeof i === 'string' ? i.replace(/[\$,]/g, '') * 1 : typeof i === 'number' ? i : 0;
            };
    
            // Total over all pages
            total = api
                .column(2)
                .data()
                .reduce((a, b) => intVal(a) + intVal(b), 0);

            // Total done
            totalDone = 0; 
            for (i=0; i<this.api().data().length;i++) {
                if(this.api().data()[i][6])
                    totalDone += this.api().data()[i][2]*1;
            }

            // Update footer
            api.column(3).footer().innerHTML =
                'Todo: ' + total + ' / '+fcuTotalPoints+' pts, &nbsp; Done: ' + totalDone + ' / '+fcuTotalPoints+' pts';
        },
        stateSave: true,
        stateSaveCallback: function(settings, data) {
            if (todotable_teardown) return;

            data["content"] = this.api().data().toArray()
            
            document.fcuconfig.slots.todotables[document.fcuconfig.slots.active_idx] = data;
            save_config();
        },
        stateLoadCallback: function (settings) {
            var stateData = document.fcuconfig.slots.todotables[document.fcuconfig.slots.active_idx];

            api = this.api()
            if (stateData && "content" in stateData && stateData["content"].length > 0) {
                content = stateData["content"];
                api.clear()
                content.forEach(function(row) {
                    api.row.add(row);
                });
            } else {
                api.clear()
                api.row.add(['Challenge', 'Finished one of your three FCU challenges', '350', 0, '','gold','',''])
                //Another weiiiird behaviour: Initial stateLoad will f*ck up the column styling. Reload ¯\_(ツ)_/¯
                setTimeout(function(){window.location.reload();}, 500);
                return;
            }

            return stateData;
        }
    });

    todotable.on('click', 'button', function (e) {
        let row = todotable.row(e.target.closest('tr'));
        row.remove();
        todotable.draw();
    });

    todotable.on('click', 'input', function (e) {
        let row = todotable.row(e.target.closest('tr'));
        let data = row.data();
        data[6] = e.target.checked;
        todotable.draw();
    });

    todotable.draw();
}


function initHideHandler(btnid, elements, config_key) {
    if ( !document.fcuconfig.settings[config_key] ) {
        elements.forEach((e)=>document.querySelector(e).classList.add("hide"));
        //document.querySelector("#fculist_options").classList.add("hide");
        //document.querySelector("#fculist_wrapper").classList.add("hide");
        document.querySelector(btnid).innerText = "(show)";
    }
    
    document.querySelector(btnid).addEventListener("click", function(e) {
        if(e.srcElement.innerText == "(hide)") {
            elements.forEach((e)=>document.querySelector(e).classList.add("hide"));
            //document.querySelector("#fculist_options").classList.add("hide");
            //document.querySelector("#fculist_wrapper").classList.add("hide");
            e.srcElement.innerText = "(show)";

            document.fcuconfig.settings[config_key] = false;
            save_config();
        } else {
            elements.forEach((e)=>document.querySelector(e).classList.remove("hide"));
            //document.querySelector("#fculist_options").classList.remove("hide");
            //document.querySelector("#fculist_wrapper").classList.remove("hide");
            e.srcElement.innerText = "(hide)";

            document.fcuconfig.settings[config_key] = true;
            save_config();
        }
    })

}


document.addEventListener( "DOMContentLoaded", function(){

    console.log("Default Config: ", document.fcuconfig);
    restore_config();
    console.log("Restored Config: ", document.fcuconfig);

    //Points
    initMinMaxSlider("Pts", fcuTasksJSON, 2);
    //Hours
    initMinMaxSlider("Hrs", fcuTasksJSON, 3);
    //Text include / exclude
    initTextFilters();

    //Slot handling
    initSlots()
    //Selection of FCU level
    initFcuLevelChange()

    //Tables
    initFcuTable();
    //Backup innerHTML for recreation of table. Because. Lazy.
    todotable_innerhtml = document.querySelector("#todolist").innerHTML;
    initTodoTable();

    //Hiding
    initHideHandler("#hide_todolist", ["#todolist_options", "#todolist_wrapper"], "show_todolist");
    initHideHandler("#hide_fculist", ["#fculist_options", "#fculist_wrapper"], "show_fculist");

});
