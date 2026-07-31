// simple-graph-editor.js - Упрощенная версия

let cy;
let graph;
let matrixR;
let nextNodeId = 1;
const INF = 1000000000;

const Dictionary = new Map();

Dictionary.set("fordFulkerson", "Алгоритм Форда-Фалкерсона");
Dictionary.set("floydWarshall", "Алгоритм Флойда-Уоршелла");
Dictionary.set("modifiedFloydWarshall", "Дополненный алгоритм Флойда-Уоршелла");
Dictionary.set("huAlgorithm", "Алгоритм Ху");

Dictionary.set("maxFlowTask", "Задача о максимальном потоке");
Dictionary.set("multipoleShortestCircuitTask", "Задача о многополюсной кратчайшей цепи");
Dictionary.set("multipoleLimitCircuitTask", "Задача о многополюсной кратчайшей цепи с оценкой пропускной способности цепей");
Dictionary.set("multipoleMaxCircuit", "Задача о многополюсной цепи с максимальной пропускной способностью");

// Словарь с названиями матриц для каждого метода
const matrixNames = {
    fordFulkerson: {
        matrices: ["Матрица решения"]
    },
    floydWarshall: {
        matrices: ["Матрица длин кратчайших цепей", "Матрица состава кратчайших цепей"]
    },
    modifiedFloydWarshall: {
        matrices: ["Матрица длин кратчайших цепей", "Матрица состава кратчайших цепей", "Матрица пропускных способностей "]
    },
    huAlgorithm: {
        matrices: ["Матрица пропускных способностей", "Матрица маршрутов"]
    }
};


// Получение матрицы смежности
function getMatrix() {
    const nodes = cy.nodes();
    const n = nodes.length;
    let matrixList = [];

    if (n === 0) return { matrixList: [], size: 0, labels: [] };

    let matrix;
    let selectedalg = document.getElementById('taskTypeSelect');

    if (selectedalg.value === 'multipoleMaxCircuit') {
        matrix = Array(n).fill().map(() => Array(n).fill(-INF));
    }
    else {
        matrix = Array(n).fill().map(() => Array(n).fill(INF));
    }

    for (let i = 0; i < n; i++) {
        matrix[i][i] = 0;
    }

    const labels = nodes.map(node => node.data('label'));
    const nodeMap = new Map();

    nodes.forEach((node, idx) => nodeMap.set(node.id(), idx));

    cy.edges().forEach(edge => {
        const sourceIdx = nodeMap.get(edge.source().id());
        const targetIdx = nodeMap.get(edge.target().id());
        const weight = edge.data('weight') || 1;

        if (sourceIdx !== undefined && targetIdx !== undefined) {
            matrix[sourceIdx][targetIdx] = weight;
        }
    });

    matrixList.push(matrix);

    let select = document.getElementById('taskTypeSelect');
    if (select.value === 'multipoleLimitCircuitTask') {
        let matrixSupportive = Array(n).fill().map(() => Array(n).fill(INF));

        matrixSupportive = getMatrixSup();

        console.table(matrixSupportive);
        matrixList.push(matrixSupportive);
    }

    return { matrixList, size: n, labels };
}

function getMatrixSup() {
    const nodes = cy.nodes();
    const n = nodes.length;

    const inp = document.getElementsByClassName('valueM');
    const array = [];
    const matrixResult = Array(n).fill().map(() => Array(n).fill(INF));

    Array.from(inp).forEach(input => {
        const value = input.value;

        if (value === '∞' || value === '') {
            array.push(INF);
            return;
        }

        if (value === '-∞') {
            array.push(-INF);
            return;
        }

        array.push(parseFloat(value));
    });

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (array.length !== 0)
                matrixResult[i][j] = array.shift();
        }
    }

    return matrixResult;
}

// Отображение матрицы
function updateMatrix(matrixSup) {
    const { matrixList, size, labels } = getMatrix();
    const container = document.getElementById('matrixPreview');

    if (size === 0) {
        container.innerHTML = '<p class="text-muted text-center small mb-0">Нет узлов</p>';
        return;
    }

    let html = '<div class="matrix-preview"><table class="table table-bordered table-sm">';
    html += '<thead><tr><th></th>';

    for (let i = 0; i < size; i++) {
        html += `<th class="text-center">${labels[i]}</th>`;
    }
    html += '</tr></thead><tbody>';

    for (let i = 0; i < size; i++) {
        html += `<tr><th class="text-center">${labels[i]}</th>`;
        for (let j = 0; j < size; j++) {
            const val = matrixList[0][i][j];
            //const highlight = val !== 0 ? 'style="background-color: #d4edda;"' : '';
            //html += `<td class="text-center" ${highlight}>${val !== INF ? val : '∞'}</td>`;
            if (val === INF) {
                html += '<td class="text-center">∞</td>';
            }
            else if (val === -INF) {
                html += '<td class="text-center">-∞</td>';
            }
            else
                html += `<td style="text-align: center; vertical-align: middle;">
                    <input type="number" class="form-control form-control-sm"
                    id="matrixValue"
                    style="width: 70px; display: inline-block; text-align: center;" 
                    value="${val}"
                    onchange="changeMatrixValue(this, ${i},${j})"></td>`;
        }
        html += '</tr>';
    }

    // html += '</tbody> nahil';
    html += `<tfoot><tr><td colspan="${size + 1}" class="text-muted small">Размер: ${size}x${size}</td></tr></tfoot>`;
    html += '</table></div>';


    container.innerHTML = html;

    let select = document.getElementById('taskTypeSelect');
    if (select.value === 'multipoleLimitCircuitTask') {
        updateMatrixForModFW(matrixSup);
    }
}

function updateMatrixForModFW(matrixSup) {
    const { matrixList, size, labels } = getMatrix();
    let html = '';

    const container = document.getElementById('matrixPreview');

    html = '<div class="matrix-dop"><table class="table table-bordered table-sm">';
    html += '<thead><tr><th></th>';
    for (let i = 0; i < size; i++) {
        html += `<th class="text-center">${labels[i]}</th>`;
    }
    html += '</tr></thead><tbody>';

    for (let i = 0; i < size; i++) {
        html += `<tr><th class="text-center">${labels[i]}</th>`;
        for (let j = 0; j < size; j++) {
            const val = matrixSup === undefined ? matrixList[1][i][j] : matrixSup[i][j];
            //const val = matrixList[1][i][j];
            if (i === j) {
                html += `<td style="text-align: center; vertical-align: middle;">
                    <input type="text"
                    class="valueM form-control form-control-sm"
                    style="width: 70px; display: inline-block; text-align: center;" 
                    value="∞"
                    onchange="changeMatrixDopValue(this)"></td>`;
                continue;
            }
            if (Math.abs(val) >= INF) {
                html += `<td style="text-align: center; vertical-align: middle;">
                    <input type="text"
                    class="valueM form-control form-control-sm"
                    style="width: 70px; display: inline-block; text-align: center;" 
                    value="-∞"
                    onchange="changeMatrixDopValue(this)"></td>`;
            }
            else
                html += `<td style="text-align: center; vertical-align: middle;">
                    <input type="text"
                    class="valueM form-control form-control-sm"
                    style="width: 70px; display: inline-block; text-align: center;" 
                    value="${val}"
                    onchange="changeMatrixDopValue(this)"></td>`;
        }
        html += '</tr>';
    }

    container.innerHTML += html;
}

function changeMatrixDopValue(input) {
    let f = false;
    if (input.value === "INF" || input.value === "бесконечность" || input.value === "Бесконечность" || input.value === "БЕСКОНЕЧНОСТЬ") {
        input.value = "∞";
        f = true;
    }
    if (input.value === "-INF" || input.value === "-бесконечность" || input.value === "-Бесконечность" || input.value === "-БЕСКОНЕЧНОСТЬ") {
        input.value = "-∞";
        f = true;
    }
    if (!f && isNaN(input.value)) {
        alert('Введите корректное число!');
        input.value = "-∞";
        return;
    }
}

function addMatrixForModFW() {
    let select = document.getElementById('taskTypeSelect');
    let selectMethod = document.getElementById('methodSelect');

    selectMethod.innerHTML = '';
    selectMethod.add(new Option('-- Выберите метод --', ''));

    if (select.value === 'multipoleLimitCircuitTask') {
        selectMethod.add(new Option('Дополненный алгоритм Флойда-Уоршелла', 'modifiedFloydWarshall'));
        updateMatrixForModFW();
    }
    else if (select.value === 'multipoleMaxCircuit') {
        selectMethod.add(new Option('Алгоритм Ху', 'huAlgorithm'));
    }
    else if (select.value === 'maxFlowTask') {
        selectMethod.add(new Option('Алгоритм Форда-Фалкерсона', 'fordFulkerson'));
    }
    else if (select.value === 'multipoleShortestCircuitTask') {
        selectMethod.add(new Option('Алгоритм Флойда-Уоршелла', 'floydWarshall'));
    }
    updateMatrix();
}

// Добавление узла
function addNodeAtPosition(x, y) {
    try {
        const nodeId = `n${nextNodeId}`;
        const nodeLabel = String.fromCharCode(64 + nextNodeId);

        cy.add({
            group: 'nodes',
            data: { id: nodeId, label: nodeLabel },
            position: { x: x, y: y }
        });
        if (nextNodeId > 3) {
            cy.layout({ name: 'preset', fit: true, animate: true }).run();
        } else {
            cy.layout({ name: 'breadthfirst', fit: true, animate: true }).run();
        }

        nextNodeId++;

        updateMatrix(getMatrixSup());
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

function addNode() {
    const container = document.getElementById('cy');
    const rect = container.getBoundingClientRect();
    addNodeAtPosition(rect.width / 2, rect.height / 2);
}

// Создание ребра (через Ctrl + перетаскивание)
function setupEdgeCreation() {
    try {
        let startNode = null;

        cy.on('tapstart', 'node', function (e) {
            if (e.originalEvent.ctrlKey) {
                startNode = e.target;
                startNode.style('background-color', '#ff9800');
                cy.container().style.cursor = 'crosshair';
                e.originalEvent.preventDefault();
            }
        });

        cy.on('tapend', 'node', function (e) {
            if (startNode && startNode !== e.target) {
                let newEdge = {
                    id: `e${Date.now()}`,
                    source: startNode.id(),
                    target: e.target.id(),
                    weight: 1,
                };

                cy.add({
                    group: 'edges',
                    data: newEdge,
                });
                startNode.style('background-color', '#4a90e2');

                const source = startNode;
                const target = e.target;

                const reverseEdge = cy.edges().filter(e =>
                    e.source().id() === target.id() &&
                    e.target().id() === source.id()
                );

                if (reverseEdge.length > 0) {
                    let hhh = cy.edges().filter(e => e.id() === newEdge.id);
                    hhh[0].data('weight', reverseEdge[0].data('weight'));
                }

                updateMatrix();
            } else if (startNode) {
                startNode.style('background-color', '#4a90e2');
            }
            startNode = null;
            cy.container().style.cursor = 'default';
        });
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

// Создание петли
function createLoop() {
    try {
        const selected = cy.$('node:selected');
        if (selected.length !== 1) {
            alert('Сначала выберите один узел');
            return;
        }

        const node = selected[0];
        cy.add({
            group: 'edges',
            data: {
                id: `loop_${Date.now()}`,
                source: node.id(),
                target: node.id(),
                weight: 1
            }
        });
        updateMatrix(getMatrixSup());
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

// Удаление выбранного
function deleteSelected() {
    try {
        const selected = cy.$(':selected');
        if (selected.length === 0) {
            alert('Выберите элемент для удаления');
            return;
        }
        cy.remove(selected);
        updateMatrix(getMatrixSup());
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

// Очистка графа
function clearGraph() {
    try {
        if (cy.elements().length === 0) {
            alert('Граф пустой, очистка невозможна!');
            return;
        }

        if (confirm('Очистить весь граф?')) {
            cy.elements().remove();
            nextNodeId = 1;
            updateMatrix();
            document.getElementById('taskTypeSelect').selectedIndex = 0;
            document.getElementById('methodSelect').innerHTML = '';
        }
        else {
            return;
        }
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

function changeMatrixValue(input, row, col) {
    const { matrixList, size, labels } = getMatrix();
    const nodes = cy.nodes();
    const newValue = parseFloat(input.value);

    if (isNaN(newValue)) {
        return;
    }

    const sourceNode = nodes[row];
    const targetNode = nodes[col];

    const edge = cy.edges().filter(e =>
        e.source().id() === sourceNode.id() &&
        e.target().id() === targetNode.id()
    );

    if (edge.length > 0) {
        edge[0].data('weight', newValue);
    }

    const reverseEdge = cy.edges().filter(e =>
        e.source().id() === targetNode.id() &&
        e.target().id() === sourceNode.id()
    );

    if (reverseEdge.length > 0) {
        reverseEdge[0].data('weight', newValue);
    }

    updateMatrix(getMatrixSup());
}

// Изменение веса ребра
function updateEdgeWeight() {
    const selected = cy.$('edge:selected');
    if (selected.length !== 1) {
        alert('Выберите одну дугу');
        return;
    }

    const newWeight = parseFloat(document.getElementById('edgeWeight').value);
    if (isNaN(newWeight)) {
        alert('Введите число');
        return;
    }

    const edge = selected[0];

    const source = edge.source();
    const target = edge.target();

    const reverseEdge = cy.edges().filter(e =>
        e.source().id() === target.id() &&
        e.target().id() === source.id()
    );

    if (reverseEdge.length > 0) {
        reverseEdge[0].data('weight', newWeight);
    }

    selected.data('weight', newWeight);
    updateMatrix(getMatrixSup());
    // alert(`Вес изменен на ${newWeight}`);
}

// Сохранение задачи
function saveTask() {
    try {
        const graphData = {
            nodes: cy.nodes().map(node => ({
                id: node.id(),
                label: node.data('label'),
                weight: node.data('weight'),
                x: node.position().x,
                y: node.position().y
            })),
            edges: cy.edges().map(edge => ({
                source: edge.source().id(),
                target: edge.target().id(),
                weight: edge.data('weight')
            })),
            taskType: document.getElementById('taskTypeSelect').value,
            method: document.getElementById('methodSelect').value,
            matrixSup: getMatrixSup(),
            nextNode: nextNodeId
        };
        const blob = new Blob([JSON.stringify(graphData)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${Dictionary.get(graphData.taskType)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    } catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

// Загрузка задачи
function loadTask() {
    if (cy.elements().length !== 0) {
        cy.elements().remove();
        nextNodeId = 1;
        updateMatrix();
    }
    document.getElementById('taskTypeSelect').selectedIndex = 0;

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);

                cy.elements().remove();

                data.nodes.forEach(node => {
                    cy.add({
                        group: 'nodes',
                        data: { id: node.id, label: node.label },
                        position: { x: node.x, y: node.y }
                    });
                });
                data.edges.forEach(edge => {
                    cy.add({
                        group: 'edges',
                        data: {
                            source: edge.source,
                            target: edge.target,
                            weight: edge.weight
                        }
                    });
                });

                if (data.nextNodeId) nextNodeId = data.nextNodeId;

                cy.layout({ name: 'preset', fit: true, padding: 30 }).run();

                const selectTask = document.getElementById('taskTypeSelect');
                selectTask.value = data.taskType;
                addMatrixForModFW();

                const selectMethod = document.getElementById('methodSelect');
                selectMethod.value = data.method;

                updateMatrix(data.matrixSup);

                alert('Задача загружена!');

            } catch (error) {
                alert('Ошибка загрузки файла');
            }
        };

        reader.readAsText(file);
    };

    input.click();
}

function loadExampleMaxFlow2() {
    try {
        cy.elements().remove();

        cy.add([
            { data: { id: 'n1', label: 'A' }, position: { x: 50, y: 150 } },
            { data: { id: 'n2', label: 'B' }, position: { x: 150, y: 50 } },
            { data: { id: 'n3', label: 'C' }, position: { x: 350, y: 50 } },
            { data: { id: 'n4', label: 'D' }, position: { x: 250, y: 150 } },
            { data: { id: 'n5', label: 'E' }, position: { x: 150, y: 250 } },
            { data: { id: 'n6', label: 'F' }, position: { x: 350, y: 250 } },
            { data: { id: 'n7', label: 'G' }, position: { x: 450, y: 150 } }
        ]);

        cy.add([
            { data: { id: 'e1', source: 'n1', target: 'n2', weight: 10 } },
            { data: { id: 'e2', source: 'n1', target: 'n4', weight: 2 } },
            { data: { id: 'e3', source: 'n1', target: 'n5', weight: 4 } },
            { data: { id: 'e4', source: 'n2', target: 'n3', weight: 5 } },
            { data: { id: 'e5', source: 'n2', target: 'n4', weight: 7 } },
            { data: { id: 'e6', source: 'n3', target: 'n7', weight: 8 } },
            { data: { id: 'e7', source: 'n4', target: 'n3', weight: 6 } },
            { data: { id: 'e8', source: 'n4', target: 'n7', weight: 2 } },
            { data: { id: 'e9', source: 'n5', target: 'n6', weight: 10 } },
            { data: { id: 'e10', source: 'n6', target: 'n7', weight: 13 } }
        ]);

        nextNodeId = 8;
        cy.layout({ name: 'preset', fit: true, padding: 30 }).run();

        let taskType = document.getElementById('taskTypeSelect');
        taskType.value = 'maxFlowTask';
        let selectMethod = document.getElementById('methodSelect');

        selectMethod.innerHTML = '';

        selectMethod.add(new Option('Алгоритм Форда-Фалкерсона', 'fordFulkerson'));


        updateMatrix();
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

function loadExampleMaxFlow1() {
    try {
        cy.elements().remove();

        cy.add([
            { data: { id: 'n1', label: 'A' }, position: { x: 50, y: 100 } },
            { data: { id: 'n2', label: 'B' }, position: { x: 200, y: 50 } },
            { data: { id: 'n3', label: 'C' }, position: { x: 350, y: 100 } },
            { data: { id: 'n4', label: 'D' }, position: { x: 150, y: 200 } },
            { data: { id: 'n5', label: 'E' }, position: { x: 300, y: 200 } }
        ]);

        cy.add([
            { data: { id: 'e1', source: 'n1', target: 'n2', weight: 2 } },
            { data: { id: 'e2', source: 'n2', target: 'n3', weight: 4 } },
            { data: { id: 'e3', source: 'n3', target: 'n4', weight: 1 } },
            { data: { id: 'e4', source: 'n3', target: 'n5', weight: 2 } },
            { data: { id: 'e5', source: 'n1', target: 'n3', weight: 3 } },
            { data: { id: 'e6', source: 'n1', target: 'n4', weight: 1 } },
            { data: { id: 'e7', source: 'n2', target: 'n5', weight: 3 } },
            { data: { id: 'e8', source: 'n4', target: 'n5', weight: 2 } }
        ]);

        nextNodeId = 6;
        cy.layout({ name: 'preset', fit: true, padding: 30 }).run();

        let taskType = document.getElementById('taskTypeSelect');
        taskType.value = 'maxFlowTask';
        let selectMethod = document.getElementById('methodSelect');

        selectMethod.innerHTML = '';

        selectMethod.add(new Option('Алгоритм Форда-Фалкерсона', 'fordFulkerson'));

        updateMatrix();
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

function loadExampleShortestCircult1() {
    try {
        cy.elements().remove();

        cy.add([
            { data: { id: 'n1', label: 'A' }, position: { x: 100, y: 100 } },
            { data: { id: 'n2', label: 'B' }, position: { x: 200, y: 100 } },
            { data: { id: 'n3', label: 'C' }, position: { x: 100, y: 200 } },
            { data: { id: 'n4', label: 'D' }, position: { x: 200, y: 200 } }
        ]);

        cy.add([
            { data: { id: 'e1', source: 'n1', target: 'n2', weight: 5 } },
            { data: { id: 'e2', source: 'n2', target: 'n3', weight: 5 } },
            { data: { id: 'e3', source: 'n2', target: 'n4', weight: 3 } },
            { data: { id: 'e4', source: 'n3', target: 'n1', weight: -3 } },
            { data: { id: 'e5', source: 'n4', target: 'n1', weight: 2 } },
            { data: { id: 'e6', source: 'n4', target: 'n3', weight: -5 } }
        ]);

        nextNodeId = 5;
        cy.layout({ name: 'preset', fit: true, padding: 30 }).run();


        let taskType = document.getElementById('taskTypeSelect');
        taskType.value = 'multipoleShortestCircuitTask';
        let selectMethod = document.getElementById('methodSelect');

        selectMethod.innerHTML = '';

        selectMethod.add(new Option('Алгоритм Флойда-Уоршелла', 'floydWarshall'));

        updateMatrix();
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

function loadExampleShortestCircult2() {
    try {
        cy.elements().remove();

        cy.add([
            { data: { id: 'n1', label: 'A' }, position: { x: 100, y: 200 } },
            { data: { id: 'n2', label: 'B' }, position: { x: 350, y: 50 } },
            { data: { id: 'n3', label: 'C' }, position: { x: 350, y: 200 } },
            { data: { id: 'n4', label: 'D' }, position: { x: 350, y: 350 } },
            { data: { id: 'n5', label: 'E' }, position: { x: 600, y: 50 } },
            { data: { id: 'n6', label: 'F' }, position: { x: 600, y: 200 } },
            { data: { id: 'n7', label: 'G' }, position: { x: 600, y: 350 } },
            { data: { id: 'n8', label: 'H' }, position: { x: 850, y: 200 } }
        ]);

        cy.add([
            { data: { id: 'e1', source: 'n1', target: 'n2', weight: 9 } },
            { data: { id: 'e2', source: 'n1', target: 'n4', weight: 3 } },
            { data: { id: 'e3', source: 'n2', target: 'n1', weight: 9 } },
            { data: { id: 'e4', source: 'n2', target: 'n3', weight: 2 } },
            { data: { id: 'e5', source: 'n2', target: 'n5', weight: 7 } },
            { data: { id: 'e6', source: 'n3', target: 'n2', weight: 2 } },
            { data: { id: 'e7', source: 'n3', target: 'n4', weight: 2 } },
            { data: { id: 'e8', source: 'n3', target: 'n5', weight: 4 } },
            { data: { id: 'e9', source: 'n3', target: 'n6', weight: 8 } },
            { data: { id: 'e10', source: 'n3', target: 'n7', weight: 6 } },
            { data: { id: 'e11', source: 'n4', target: 'n1', weight: 3 } },
            { data: { id: 'e12', source: 'n4', target: 'n3', weight: 2 } },
            { data: { id: 'e13', source: 'n4', target: 'n7', weight: 5 } },
            { data: { id: 'e14', source: 'n5', target: 'n2', weight: 7 } },
            { data: { id: 'e15', source: 'n5', target: 'n3', weight: 4 } },
            { data: { id: 'e16', source: 'n5', target: 'n6', weight: 10 } },
            { data: { id: 'e17', source: 'n6', target: 'n3', weight: 8 } },
            { data: { id: 'e18', source: 'n6', target: 'n5', weight: 10 } },
            { data: { id: 'e19', source: 'n6', target: 'n7', weight: 7 } },
            { data: { id: 'e20', source: 'n7', target: 'n3', weight: 6 } },
            { data: { id: 'e21', source: 'n7', target: 'n4', weight: 5 } },
            { data: { id: 'e22', source: 'n7', target: 'n6', weight: 7 } },
            { data: { id: 'e23', source: 'n8', target: 'n5', weight: 9 } },
            { data: { id: 'e24', source: 'n8', target: 'n6', weight: 12 } },
            { data: { id: 'e25', source: 'n8', target: 'n7', weight: 10 } }
        ]);

        nextNodeId = 9;
        cy.layout({ name: 'preset', fit: true, padding: 30 }).run();

        let taskType = document.getElementById('taskTypeSelect');
        taskType.value = 'multipoleShortestCircuitTask';
        let selectMethod = document.getElementById('methodSelect');

        selectMethod.innerHTML = '';

        selectMethod.add(new Option('Алгоритм Флойда-Уоршелла', 'floydWarshall'));

        updateMatrix();
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

function loadExampleLimitCircult1() {
    try {
        cy.elements().remove();

        cy.add([
            { data: { id: 'n1', label: 'A' }, position: { x: 100, y: 100 } },
            { data: { id: 'n2', label: 'B' }, position: { x: 300, y: 100 } },
            { data: { id: 'n3', label: 'C' }, position: { x: 300, y: 300 } },
            { data: { id: 'n4', label: 'D' }, position: { x: 200, y: 200 } },
            { data: { id: 'n5', label: 'E' }, position: { x: 100, y: 300 } }
        ]);

        cy.add([
            { data: { id: 'e1', source: 'n1', target: 'n2', weight: 4 } },
            { data: { id: 'e2', source: 'n1', target: 'n5', weight: 10 } },
            { data: { id: 'e3', source: 'n2', target: 'n3', weight: 3 } },
            { data: { id: 'e4', source: 'n3', target: 'n4', weight: 2 } },
            { data: { id: 'e5', source: 'n3', target: 'n5', weight: 6 } },
            { data: { id: 'e6', source: 'n4', target: 'n5', weight: 5 } }
        ]);

        nextNodeId = 6;
        cy.layout({ name: 'preset', fit: true, padding: 30 }).run();

        let taskType = document.getElementById('taskTypeSelect');
        taskType.value = 'multipoleLimitCircuitTask';
        let selectMethod = document.getElementById('methodSelect');

        selectMethod.innerHTML = '';

        selectMethod.add(new Option('Дополненный алгоритм Флойда-Уоршелла', 'modifiedFloydWarshall'));

        let dopMatrix = [
            [INF, 100, -INF, -INF, 40],
            [-INF, INF, 60, -INF, -INF],
            [-INF, -INF, INF, 80, 50],
            [-INF, -INF, -INF, INF, 70],
            [-INF, -INF, -INF, -INF, INF]
        ];

        updateMatrix(dopMatrix);
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

function loadExampleLimitCircult2() {
    try {
        cy.elements().remove();

        cy.add([
            { data: { id: 'n1', label: 'A' }, position: { x: 100, y: 100 } },
            { data: { id: 'n2', label: 'B' }, position: { x: 500, y: 100 } },
            { data: { id: 'n3', label: 'C' }, position: { x: 500, y: 350 } },
            { data: { id: 'n4', label: 'D' }, position: { x: 100, y: 350 } },
            { data: { id: 'n5', label: 'E' }, position: { x: 200, y: 200 } },
            { data: { id: 'n6', label: 'F' }, position: { x: 400, y: 250 } }
        ]);

        cy.add([
            { data: { id: 'e1', source: 'n1', target: 'n2', weight: 120 } },
            { data: { id: 'e2', source: 'n1', target: 'n4', weight: 80 } },
            { data: { id: 'e3', source: 'n2', target: 'n1', weight: 120 } },
            { data: { id: 'e4', source: 'n2', target: 'n3', weight: 90 } },
            { data: { id: 'e5', source: 'n2', target: 'n5', weight: 150 } },
            { data: { id: 'e6', source: 'n3', target: 'n2', weight: 90 } },
            { data: { id: 'e7', source: 'n3', target: 'n4', weight: 60 } },
            { data: { id: 'e8', source: 'n3', target: 'n6', weight: 110 } },
            { data: { id: 'e9', source: 'n4', target: 'n1', weight: 80 } },
            { data: { id: 'e10', source: 'n4', target: 'n3', weight: 60 } },
            { data: { id: 'e11', source: 'n4', target: 'n5', weight: 100 } },
            { data: { id: 'e12', source: 'n5', target: 'n2', weight: 150 } },
            { data: { id: 'e13', source: 'n5', target: 'n4', weight: 100 } },
            { data: { id: 'e14', source: 'n5', target: 'n6', weight: 70 } },
            { data: { id: 'e15', source: 'n6', target: 'n3', weight: 110 } },
            { data: { id: 'e16', source: 'n6', target: 'n5', weight: 70 } }
        ]);

        nextNodeId = 7;
        cy.layout({ name: 'preset', fit: true, padding: 30 }).run();

        let taskType = document.getElementById('taskTypeSelect');
        taskType.value = 'multipoleLimitCircuitTask';
        let selectMethod = document.getElementById('methodSelect');

        selectMethod.innerHTML = '';

        selectMethod.add(new Option('Дополненный алгоритм Флойда-Уоршелла', 'modifiedFloydWarshall'));

        let dopMatrix = [
            [INF, 4.8, -INF, 5, -INF, -INF],
            [4.8, INF, 4.5, -INF, 4.2, -INF],
            [-INF, 4.5, INF, 4.9, -INF, 4.7],
            [5.0, -INF, 4.9, INF, 4.3, -INF],
            [-INF, 4.2, -INF, 4.3, INF, 5.5],
            [-INF, -INF, 4.7, -INF, 5.5, INF]
        ];

        updateMatrix(dopMatrix);
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

function loadExampleMaxCircult() {
    try {
        cy.elements().remove();

        cy.add([
            { data: { id: 'n1', label: 'A' }, position: { x: 100, y: 100 } },
            { data: { id: 'n2', label: 'B' }, position: { x: 300, y: 100 } },
            { data: { id: 'n3', label: 'C' }, position: { x: 100, y: 250 } },
            { data: { id: 'n4', label: 'D' }, position: { x: 300, y: 250 } },
            { data: { id: 'n5', label: 'E' }, position: { x: 500, y: 100 } },
            { data: { id: 'n6', label: 'F' }, position: { x: 100, y: 400 } },
            { data: { id: 'n7', label: 'G' }, position: { x: 500, y: 400 } }
        ]);

        cy.add([
            { data: { id: 'e1', source: 'n1', target: 'n2', weight: 11 } },
            { data: { id: 'e2', source: 'n1', target: 'n3', weight: 30 } },
            { data: { id: 'e3', source: 'n2', target: 'n1', weight: 11 } },
            { data: { id: 'e4', source: 'n2', target: 'n4', weight: 12 } },
            { data: { id: 'e5', source: 'n2', target: 'n5', weight: 2 } },
            { data: { id: 'e6', source: 'n3', target: 'n1', weight: 30 } },
            { data: { id: 'e7', source: 'n3', target: 'n4', weight: 19 } },
            { data: { id: 'e8', source: 'n3', target: 'n6', weight: 4 } },
            { data: { id: 'e9', source: 'n4', target: 'n2', weight: 12 } },
            { data: { id: 'e10', source: 'n4', target: 'n3', weight: 19 } },
            { data: { id: 'e11', source: 'n4', target: 'n5', weight: 11 } },
            { data: { id: 'e12', source: 'n4', target: 'n6', weight: 9 } },
            { data: { id: 'e13', source: 'n5', target: 'n2', weight: 2 } },
            { data: { id: 'e14', source: 'n5', target: 'n4', weight: 11 } },
            { data: { id: 'e15', source: 'n6', target: 'n3', weight: 4 } },
            { data: { id: 'e16', source: 'n6', target: 'n4', weight: 9 } },
            { data: { id: 'e17', source: 'n7', target: 'n4', weight: 20 } },
            { data: { id: 'e18', source: 'n7', target: 'n5', weight: 1 } },
            { data: { id: 'e19', source: 'n7', target: 'n6', weight: 1 } },
        ]);

        nextNodeId = 8;
        cy.layout({ name: 'preset', fit: true, padding: 30 }).run();

        let taskType = document.getElementById('taskTypeSelect');
        taskType.value = 'multipoleMaxCircuit';
        let selectMethod = document.getElementById('methodSelect');

        selectMethod.innerHTML = '';

        selectMethod.add(new Option('Алгоритм Ху', 'huAlgorithm'));

        updateMatrix();
    }
    catch (error) {
        alert(`Ошибка!\n${error.message}`);
        return;
    }
}

// Отправка на сервер
async function solve() {
    const taskType = document.getElementById('taskTypeSelect').value;
    const method = document.getElementById('methodSelect').value;
    if (!taskType) {
        alert('Выберите тип задачи');
        return;
    }
    if (!method) {
        alert('Выберите метод решения');
        return;
    }

    const { matrixList, size, labels } = getMatrix();
    if (size === 0) {
        alert('Добавьте узлы');
        return;
    }

    const data = {
        Method: method,
        MatrixSize: size,
        matrix: matrixList,
        NodeLabels: labels
    };

    const modal = new bootstrap.Modal(document.getElementById('resultModal'));
    document.getElementById('resultContent').innerHTML = '<div class="text-center">Вычисление...</div>';
    modal.show();

    try {
        const response = await fetch('/NetworkOptimization/SolveFromGraph', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        let html = "";
        if (result.success && result.matrix) {

            html += '<div class="card-body">'
            //let select = document.getElementById('taskTypeSelect');
            //html += `<div><h3>Примененный метод: ${select.options[select.selectedIndex].text}</h3></div>`;
            html += `<div><h3>Примененный метод: ${Dictionary.get(result.method)}</h3></div>`;

            html += '<div class="card-body p-0">';
            html += '<div id="gr" style="height: 500px; width: 100%; border: 1px solid #dee2e6;">';
            html += '</div>';
            html += '</div>';

            if (result.method !== "fordFulkerson") {
                matrixR = result.matrix[1];
                html += '<div>';
                html += '<select style="width: 50%; text-align: center" id="sselect" required></select>';
                html += '<select style="width: 50%; text-align: center" id="ssselect" required></select>';
                html += '</div>';
            }

            switch (result.method) {
                case ("fordFulkerson"): {
                    html += '<br><h4 id="info"></h4>';
                    break;
                }
                case ("floydWarshall"): {
                    html += '<br><h4 id="info"></h4>';
                    break;
                }
                case ("modifiedFloydWarshall"): {
                    html += '<br><h4 id="info"></h4>';
                    html += '<br><h4 id="info2"></h4>';
                    break;
                }
                case ("huAlgorithm"): {
                    html += '<br><h4 id="info"></h4>';
                    break;
                }
            }

            html += '<br><h5><input type = "checkbox" name = "agreement" onchange="checkTables(this)"> Показать матрицы решения</h5><br>';

            result.matrix.forEach((matr, idM) => {
                let nameMatrix = matrixNames[result.method].matrices[idM];

                html += `<div class="text-center matrises" style="visibility: collapse;"><h5>${nameMatrix}</h5></div>`;
                html += '<table class="table table-bordered matrises" style="width: auto; margin: 0 auto; visibility: collapse;">';
                html += '<thead>';
                html += '<tr>';
                html += '<th class="text-center"></th>';
                for (let j = 0; j < result.matrixSize; j++) {
                    html += `<th class="text-center">${labels[j]}</th>`;
                }
                html += '</tr>';
                html += '</thead>';
                html += '<tbody>';

                for (let i = 0; i < result.matrixSize; i++) {
                    html += '<tr>';
                    html += `<th class="text-center">${labels[i]}</th>`;
                    for (let j = 0; j < result.matrixSize; j++) {
                        if (matr[i][j] >= INF) {
                            html += '<td class="text-center p-3">∞</td>';
                        } else if (Math.abs(matr[i][j]) >= INF) {
                            html += '<td class="text-center p-3">-∞</td>';
                        } else {
                            html += `<td class="text-center p-3">${matr[i][j]}</td>`;
                        }
                    }
                    html += '</td>';
                }
                html += '</tbody>';
                html += '<table>';
                html += '<br>';
            });
        }
        else {
            html += `<div class="alert alert-danger">Ошибка: ${result.failure}</div>`;
        }
        document.getElementById('resultContent').innerHTML = html;
        //document.getElementById('resultContent').innerHTML = `<pre class="bg-light p-2">${JSON.stringify(result, null, 2)}</pre>`;

        if (result.method !== "fordFulkerson") {

            let select1 = document.getElementById('sselect');
            let select2 = document.getElementById('ssselect');

            select1.addEventListener('change', () => choiseNode1(result));
            select2.addEventListener('change', () => choiseNode1(result));

            select1.length = 0;
            select2.length = 0;

            select1.add(new Option('-- Выберите узел --', ''));
            select2.add(new Option('-- Выберите узел --', ''));

            labels.forEach(label => {
                select1.add(new Option(label, label));
                select2.add(new Option(label, label));
            });
        }
        else if (result.method === "fordFulkerson") {
            if (graph)
                graph.destroy();

            cy.elements().unselect();

            graph = cytoscape({
                container: document.getElementById('gr'),
                elements: cy.json().elements,
                style: cy.style().json(),
                layout: { name: 'preset', fit: true, padding: 30 }
            });

            setViewOnlyMode(graph);

            const edges = graph.edges();
            const nodes = graph.nodes();

            let maxFlowValue = 0;
            let maxFlow1 = 0, maxFlow2 = 0;

            for (let i = 0; i < result.matrixSize; i++) {
                for (let j = 0; j < result.matrixSize; j++) {
                    const value = result.matrix[0][i][j];
                    if (value !== INF) {
                        const edge = edges.filter(ed =>
                            ed.source().id() === nodes[i].id() &&
                            ed.target().id() === nodes[j].id()
                        )[0];

                        if (edge) {
                            edge.style('label', `${value}/${edge.data('weight')}`);
                            //console.log(`Ребро ${nodes[i].data('label')}→${nodes[j].data('label')}: ${value}`);
                        }
                        else {
                            console.log('Дуга не найдена!');
                        }
                    }
                }
                maxFlow1 += result.matrix[0][0][i];
                maxFlow2 += result.matrix[0][i][result.matrixSize - 1];
            }

            if (maxFlow1 === maxFlow2) {
                maxFlowValue = maxFlow1;
                const element = document.getElementById('info');
                if (element) {
                    element.textContent = `Величина масимального потока: ${maxFlowValue}`;
                } else {
                    console.error('Элемент не найден!');
                }
            }
            else
                html += `<div><h4>Решение не найдено!</h4></div>`
        }
    } catch (error) {
        document.getElementById('resultContent').innerHTML =
            `<div class="alert alert-danger">Ошибка: ${error.message}</div>`;
    }
}

function checkTables(check) {
    const elements = document.getElementsByClassName('matrises');
    Array.from(elements).forEach(element => {
        element.style.visibility = check.checked ? 'visible' : 'collapse';
    });
}

function setViewOnlyMode(graph) {
    graph.userPanningEnabled(true);
    graph.boxSelectionEnabled(false);
    graph.autoungrabify(true);
    graph.autounselectify(true);
    graph.userZoomingEnabled(true);

    graph.nodes().forEach(node => {
        node.style('events', 'no');
    });

    graph.edges().forEach(edge => {
        edge.style('events', 'no');
    });

    graph.container().style.cursor = 'default';
}

function choiseNode1(result) {
    let selectTo = document.getElementById('ssselect');
    let selectFrom = document.getElementById('sselect');

    if (selectTo.options[selectTo.selectedIndex].text !== '-- Выберите узел --') {
        if (graph)
            graph.destroy();

        cy.elements().unselect();

        graph = cytoscape({
            container: document.getElementById('gr'),
            elements: cy.json().elements,
            style: cy.style().json(),
            layout: { name: 'preset', fit: true, padding: 30 }
        });

        setViewOnlyMode(graph);

        let numNodeFrom;
        let numNodeTo;
        let num = 0;

        graph.nodes().forEach(node => {
            if (node.data('label') === selectFrom.options[selectFrom.selectedIndex].text) {
                numNodeFrom = num;
                node.style('background-color', '#ff0000');
            }

            if (node.data('label') === selectTo.options[selectTo.selectedIndex].text) {
                numNodeTo = num;
                node.style('background-color', '#00ff00');
            }
            num++;
        });

        let index = numNodeFrom;
        const arr = new Array();
        const nodes = cy.nodes();
        arr.push(nodes[index]);

        while (matrixR[index][numNodeTo] - 1 !== numNodeTo) {
            index = matrixR[index][numNodeTo] - 1;
            arr.push(nodes[index]);
        }
        arr.push(nodes[matrixR[index][numNodeTo] - 1]);

        for (let i = 0; i < arr.length; i++) {
            if (i !== arr.length - 1) {
                const edge = graph.edges().filter(ed =>
                    (ed.source().id() === arr[i].id() && ed.target().id() === arr[i + 1].id())
                )[0];
                if (edge) {
                    edge.style('line-color', '#ff0000');
                    edge.style('target-arrow-color', '#ff0000');
                    edge.style('width', 4);
                }
            }
        }

        const resultText =
            (result.matrix[0][numNodeFrom][numNodeTo]) >= INF ? '∞' :
                (Math.abs(result.matrix[0][numNodeFrom][numNodeTo]) >= INF) ? '-∞' :
                    result.matrix[0][numNodeFrom][numNodeTo];

        switch (result.method) {
            case ("floydWarshall"): {
                document.getElementById('info').textContent = `Величина кратчайшего пути: ${resultText}`;
                break;
            }
            case ("modifiedFloydWarshall"): {
                document.getElementById('info').textContent = `Величина кратчайшего пути: ${resultText}`;
                const resultText2 =
                    (result.matrix[2][numNodeFrom][numNodeTo]) >= INF ? '∞' :
                        (Math.abs(result.matrix[2][numNodeFrom][numNodeTo]) >= INF) ? '-∞' :
                            result.matrix[2][numNodeFrom][numNodeTo];
                document.getElementById('info2').textContent = `Максимальная пропускная способность: ${resultText2}`;
                break;
            }
            case ("huAlgorithm"): {
                document.getElementById('info').textContent = `Наибольшая пропускная способность по данному маршруту: ${resultText}`;
                break;
            }
        }
    }
}

// Инициализация графа
function initGraph() {
    try {
        cy = cytoscape({
            container: document.getElementById('cy'),
            style: [
                {
                    selector: 'node',
                    style: {
                        'background-color': '#4a90e2',
                        'label': 'data(label)',
                        'width': 50,
                        'height': 50,
                        'font-size': '14px',
                        'font-weight': 'bold',
                        'text-valign': 'center',
                        'text-halign': 'center',
                        'color': '#fff'
                    }
                },
                {
                    selector: 'node:selected',
                    style: {
                        'background-color': '#e74c3c'
                    }
                },
                {
                    selector: 'edge',
                    style: {
                        'width': 2,
                        'line-color': '#95a5a6',
                        'target-arrow-color': '#95a5a6',
                        'target-arrow-shape': 'triangle',
                        'curve-style': 'bezier',
                        'label': 'data(weight)',
                        'font-size': '12px',
                        'text-background-color': '#fff',
                        'text-background-opacity': 0.8,
                        'text-background-padding': '3px'
                    }
                },
                {
                    selector: 'edge:selected',
                    style: {
                        'line-color': '#e74c3c',
                        'width': 3
                    }
                }
            ],
            layout: { name: 'breadthfirst', fit: true, padding: 30 }
        });

        setupEdgeCreation();

        // Двойной клик для добавления узла
        cy.on('dbltap', function (e) {

            //console.log(e.position.x);
            //console.log(e.position.y);

            addNodeAtPosition(e.position.x, e.position.y);
        });

        // Показываем информацию о выбранном элементе
        cy.on('tap', 'node', function (e) {
            const node = e.target;
            document.getElementById('selectedInfo').innerHTML =
                `<strong>Узел:</strong> ${node.data('label')}<br>
             <small>Вес дуг можно изменить, выбрав дугу</small>`;
            document.getElementById('edgeWeightPanel').style.display = 'none';
        });

        cy.on('tap', 'edge', function (e) {
            const edge = e.target;
            document.getElementById('selectedInfo').innerHTML =
                `<strong>Дуга:</strong> ${edge.source().data('label')} → ${edge.target().data('label')}<br>
             <small>Вес: ${edge.data('weight')}</small>`;
            document.getElementById('edgeWeightPanel').style.display = 'block';
            document.getElementById('edgeWeight').value = edge.data('weight');
        });

        cy.on('tap', function (e) {
            if (e.target === cy) {
                document.getElementById('selectedInfo').innerHTML = 'Ничего не выбрано';
                document.getElementById('edgeWeightPanel').style.display = 'none';
            }
        });

        let selectTask = document.getElementById('taskTypeSelect');
        selectTask.add(new Option('-- Выберите задачу --', ''));
        selectTask.add(new Option('Задача о максимальном потоке', 'maxFlowTask'));
        selectTask.add(new Option('Задача о многополюсной кратчайшей цепи', 'multipoleShortestCircuitTask'));
        selectTask.add(new Option('Задача о многополюсной кратчайшей цепи с оценкой пропускной способности цепей', 'multipoleLimitCircuitTask'));
        selectTask.add(new Option('Задача о многополюсной цепи с максимальной пропускной способности', 'multipoleMaxCircuit'));

    } catch (error) {
        alert(`Ошибка при запуске!\n${error.message}`);
        return;
    }
}

// Запуск
document.addEventListener('DOMContentLoaded', function () {
    initGraph();

    document.getElementById('addNodeBtn').onclick = addNode;
    document.getElementById('deleteSelectedBtn').onclick = deleteSelected;
    document.getElementById('clearGraphBtn').onclick = clearGraph;

    //document.getElementById('loadExample1Btn').onclick = loadExampleMaxFlow1;
    //document.getElementById('loadExample2Btn').onclick = loadExampleMaxFlow2;
    //document.getElementById('loadExample4Btn').onclick = loadExampleShortestCircult2;
    //document.getElementById('loadExample5Btn').onclick = loadExampleLimitCircult1;
    //document.getElementById('loadExample6Btn').onclick = loadExampleLimitCircult2;
    //document.getElementById('loadExample7Btn').onclick = loadExampleMaxCircult;

    document.getElementById('solveBtn').onclick = solve;
    document.getElementById('saveTaskBtn').onclick = saveTask;
    document.getElementById('loadTaskBtn').onclick = loadTask;

    document.getElementById('updateWeightBtn').onclick = updateEdgeWeight;
    document.getElementById('createLoopBtn').onclick = createLoop;
    document.getElementById('taskTypeSelect').onchange = addMatrixForModFW;

});