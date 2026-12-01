import { createFeedModel } from './model.js';
import { createFeedView } from './view.js';
import { createFeedController } from './controller.js';

document.addEventListener('DOMContentLoaded', () => {
    const model = createFeedModel();
    const view = createFeedView();
    const controller = createFeedController(model, view);
    controller.init();
});
