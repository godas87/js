class youtubeIframeAPI{

    constructor(){     
        
        this.videoPlayer = document.getElementById('videoPlayer');

        this.tag = document.createElement('script');
        this.tag.src = "https://www.youtube.com/iframe_api";            
        this.firstScriptTag = document.getElementsByTagName('script')[0];
        this.firstScriptTag.parentNode.insertBefore(this.tag, this.firstScriptTag);

        this.player;
        this.done = false;
        this.getEvent;
    }

    ini( videoId ){              
        
        this.player = new YT.Player('videoPlayer', {
            height: '360',
            width: '640',
            videoId: videoId,
            playerVars: {
                autoplay: 0,
                loop: 0,
                controls: 0,
                showinfo: 0,
                autohide: 1,
                modestbranding: 1,
                vq: 'hd1080'
            },
            events: {
                'onReady': this.onPlayerReady,
                'onStateChange': this.onPlayerStateChange
            }
        });

    }

    close(){
        videoPlayer.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
    }

    onPlayerReady(event){            
        event.target.playVideo();            
    }
    
    onPlayerStateChange(event){            
        if (event.data == YT.PlayerState.PLAYING && !this.done) {
            setTimeout(stopVideo, 6000);
            this.done = true;
        }
    }

}