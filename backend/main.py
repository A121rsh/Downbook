from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import yt_dlp
import uvicorn

app = FastAPI()

# --- CORS Configuration ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class VideoRequest(BaseModel):
    url: str

def get_video_info(url: str):
    """
    yt-dlp ka use karke video aur BEST AUDIO link nikalta hai.
    """
    ydl_opts = {
        'quiet': True,
        'no_warnings': True,
        'format': 'best', 
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            
            # 1. Direct Video URL (Mp4 usually)
            video_url = info.get('url', None)
            
            # 2. Audio URL Dhoondna (Logic)
            audio_url = None
            formats = info.get('formats', [])
            
            # Formats loop karke check karo ki kisme sirf audio hai (vcodec='none')
            for f in formats:
                if f.get('vcodec') == 'none' and f.get('acodec') != 'none':
                    audio_url = f.get('url')
                    # Sabse achi quality usually last mein hoti hai, isliye break nahi kar rahe
                    # taki loop chalta rahe aur latest (best) wala select ho.
            
            # Agar alag se audio nahi mila, to video url hi audio ke liye use kar lo (Fallback)
            if not audio_url:
                audio_url = video_url

            return {
                "status": "success",
                "title": info.get('title', 'Unknown Title'),
                "thumbnail": info.get('thumbnail', None),
                "duration": info.get('duration_string', '0:00'),
                "platform": info.get('extractor_key', 'Unknown'),
                "download_url": video_url,
                "audio_url": audio_url,  # <--- NEW: Ye frontend ko bhejenge
                "webpage_url": info.get('webpage_url', url)
            }
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/")
def read_root():
    return {"message": "Downbook Backend is Active 🚀"}

@app.post("/api/get-info")
def fetch_video_info(request: VideoRequest):
    print(f"Processing URL: {request.url}")
    data = get_video_info(request.url)
    if data["status"] == "error":
        raise HTTPException(status_code=400, detail="Could not fetch video info.")
    return data

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)