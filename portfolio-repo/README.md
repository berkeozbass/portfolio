# Berke Özbaş · Portfolio

Personal portfolio site of Berke Özbaş, cybersecurity analyst and physics student at Ankara University.

**Live:** https://berkeportfoliovercel.vercel.app

## Features

- **Packet inspector:** project cards open into IPv4, TCP and payload layers on hover
- **Command palette:** press `Ctrl/Cmd + K` to jump to sections, open links or pause effects
- **Canvas effects:** matrix rain and a two-source wave interference field in the hero, paused off-screen
- **Accessibility:** keyboard navigation, focus states and `prefers-reduced-motion` support
- **No framework:** plain HTML, CSS and vanilla JavaScript, no build step

## Structure

```
index.html
assets/
  css/style.css
  js/
    main.js              # wires everything up
    command-palette.js   # Ctrl/Cmd + K menu
    packet-inspector.js  # layered project cards
    matrix-rain.js       # background canvas
    wave-field.js        # hero interference canvas
    glitch.js            # hero heading glitch
    smooth-scroll.js     # eased scrolling
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Deploy

Deployed on Vercel as a static site. Any static host (GitHub Pages, Netlify) works with no configuration.

## License

Code is released under the MIT License. The text and personal content of the site belong to Berke Özbaş.
