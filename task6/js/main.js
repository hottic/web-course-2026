import { createSnakeModel } from './model.js';
import { createSnakeView } from './view.js';
import { createSnakeController } from './controller.js';

document.addEventListener('DOMContentLoaded', () => {
    const model = createSnakeModel();
    const view = createSnakeView();
    const controller = createSnakeController(model, view);
    controller.init();
});
