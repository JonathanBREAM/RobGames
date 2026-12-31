// Rob'Games, version PC légère : le jeu dans une fenêtre, avec le moteur web déjà présent dans Windows (WebView2).
package main

import (
	"context"
	"embed"
	"io/fs"
	"log"
	"os"
	"path/filepath"
	"sync/atomic"
	"time"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/windows"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

//go:embed app
var files embed.FS

func main() {
	// Le multi continue fenêtre réduite, et la musique démarre sans clic.
	os.Setenv("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--autoplay-policy=no-user-gesture-required --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows")
	game, err := fs.Sub(files, "app")
	if err != nil {
		log.Fatal(err)
	}
	// Dossier fixe : la progression reste la même si le fichier .exe change de nom ou de place.
	data := ""
	if d, err := os.UserCacheDir(); err == nil {
		data = filepath.Join(d, "RobGames", "donnees")
	}
	var ctx context.Context
	var closing atomic.Bool
	err = wails.Run(&options.App{
		Title: "Rob’Games", Width: 1280, Height: 800, MinWidth: 640, MinHeight: 480,
		WindowStartState: options.Maximised,
		BackgroundColour: options.NewRGB(15, 21, 51),
		AssetServer:      &assetserver.Options{Assets: game},
		OnStartup:        func(c context.Context) { ctx = c },
		// La fenêtre se ferme sans prévenir la page : on lui laisse le temps de noter
		// un combat quitté et de dire aux autres joueurs qu'elle part.
		OnBeforeClose: func(c context.Context) bool {
			if closing.Swap(true) {
				return false
			}
			go func() {
				runtime.WindowExecJS(c, `window.dispatchEvent(new Event("pagehide"))`)
				time.Sleep(400 * time.Millisecond)
				runtime.Quit(c)
			}()
			return true
		},
		SingleInstanceLock: &options.SingleInstanceLock{UniqueId: "com.robgames.pc.leger", OnSecondInstanceLaunch: func(options.SecondInstanceData) {
			if ctx != nil {
				runtime.WindowUnminimise(ctx)
				runtime.Show(ctx)
			}
		}},
		Windows: &windows.Options{
			WebviewUserDataPath: data, IsZoomControlEnabled: true, ZoomFactor: 1, Theme: windows.Dark,
			Messages: &windows.Messages{
				InstallationRequired: "Rob'Games a besoin d'un composant gratuit de Microsoft (WebView2). Appuie sur OK pour l'installer, puis patiente un peu.",
				UpdateRequired:       "Le composant WebView2 de Microsoft doit être mis à jour. Appuie sur OK, puis patiente un peu.",
				MissingRequirements:  "Composant manquant", Webview2NotInstalled: "WebView2 n'est pas installé",
				Error: "Erreur", FailedToInstall: "L'installation a échoué. Réessaie.",
				DownloadPage:         "Rob'Games a besoin de WebView2, un composant gratuit de Microsoft. Appuie sur OK pour ouvrir la page de téléchargement.",
				PressOKToInstall:     "Appuie sur OK pour installer.",
				ContactAdmin:         "Rob'Games a besoin de WebView2, un composant gratuit de Microsoft.",
				InvalidFixedWebview2: "La version de WebView2 indiquée ne convient pas.",
				WebView2ProcessCrash: "Le moteur web s'est arrêté. Relance le jeu.",
			},
		},
	})
	if err != nil {
		log.Fatal(err)
	}
}
