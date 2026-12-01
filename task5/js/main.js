import { createSimonModel } from './model.js';
import { createSimonView } from './view.js';
import { createSimonController } from './controller.js';

document.addEventListener('DOMContentLoaded', () => {
    const model = createSimonModel();
    const view = createSimonView();
    const controller = createSimonController(model, view);
    controller.init();
});
