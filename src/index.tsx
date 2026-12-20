import { createElement } from 'react'
import { Application, ViewController, Window, renderRoot } from 'nitro-ui-renderer'
import { App } from './App'

// Like registerApp, minus its white root background: the overlay must stay see-through to the home screen.
Application.registerRoot((scene) => {
  const controller = new ViewController()
  renderRoot(createElement(App), controller)
  return new Window(scene, controller)
})
