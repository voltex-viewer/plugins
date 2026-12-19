# Voltex plugins

The default plugin registry for [Voltex](https://app.voltexviewer.com/). Plugins listed here can be installed from Voltex's plugin manager.

## Add or update a plugin

1. Upload your `.vxpkg` file to a public URL, such as a GitHub release.
2. Add or update your plugin in `registry.json`:

   ```json
   {
     "name": "@voltex-viewer/extended-demo-signals-plugin",
     "source": "https://github.com/voltex-viewer/extended-demo-signals-plugin/releases/download/v1.1.0/extended-demo-signals.vxpkg",
     "integrity": "sha256-..."
   }
   ```

   `integrity` is the file's SHA-256 hash in base64url.
3. Open a pull request.

## Host your own registry

You can run your own registry and add its URL in the plugin manager's settings.

### Use this repository

Fork this repository, then add the variables and secrets listed in [publish.yml](.github/workflows/publish.yml) to your fork's settings. Plugins are uploaded to S3-compatible storage, which must be public and allow cross-origin requests (CORS).

### Use a static site

You can also put the files on any website that allows cross-origin requests (CORS):

```
index.json
packages/<name>/<integrity>.vxpkg
```

`index.json` lists the latest version of each plugin:

```json
{
  "plugins": [
    {
      "name": "@voltex-viewer/extended-demo-signals-plugin",
      "version": "1.1.0",
      "integrity": "sha256-...",
      "displayName": "Extended Demo Signals",
      "description": "More demo signals for Voltex",
      "voltexApiVersion": "^0.8.0"
    }
  ]
}
```
