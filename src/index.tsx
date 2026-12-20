import { createElement } from 'react'
import { Application, ViewController, Window, renderRoot } from 'nitro-ui-renderer'
import { App } from './App'

// Like registerApp, minus its white root background: the window's surface color shows until the app draws.
Application.registerRoot((scene) => {
  const controller = new ViewController()
  renderRoot(createElement(App), controller)
  return new Window(scene, controller)
})
