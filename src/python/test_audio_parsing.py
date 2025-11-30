import unittest
from unittest.mock import patch, MagicMock
import json
from pathlib import Path
import sys

# Import the module to test
# We need to add the directory to sys.path to import stream_proxy
sys.path.append(r"c:\Users\abhis\.gemini\antigravity\scratch\Movies_Streaming")
import stream_proxy

class TestAudioParsing(unittest.TestCase):

    @patch('subprocess.run')
    def test_get_audio_tracks_success(self, mock_run):
        # Mock ffprobe output
        mock_output = {
            "streams": [
                {
                    "index": 1,
                    "tags": {
                        "language": "eng",
                        "title": "English Stereo"
                    }
                },
                {
                    "index": 2,
                    "tags": {
                        "language": "hin",
                        "title": "Hindi Surround"
                    }
                }
            ]
        }
        
        mock_result = MagicMock()
        mock_result.returncode = 0
        mock_result.stdout = json.dumps(mock_output)
        mock_run.return_value = mock_result

        tracks = stream_proxy.get_audio_tracks("http://example.com/video.mkv")
        
        self.assertEqual(len(tracks), 2)
        self.assertEqual(tracks[0]['lang'], 'eng')
        self.assertEqual(tracks[0]['title'], 'English Stereo')
        self.assertEqual(tracks[1]['lang'], 'hin')
        self.assertEqual(tracks[1]['title'], 'Hindi Surround')

    @patch('subprocess.run')
    def test_get_audio_tracks_fallback(self, mock_run):
        # Mock ffprobe failure
        mock_result = MagicMock()
        mock_result.returncode = 1
        mock_result.stderr = "Error probing"
        mock_run.return_value = mock_result

        tracks = stream_proxy.get_audio_tracks("http://example.com/video.mkv")
        
        self.assertEqual(len(tracks), 1)
        self.assertEqual(tracks[0]['lang'], 'und')
        self.assertEqual(tracks[0]['title'], 'Unknown')

    def test_build_ffmpeg_command(self):
        audio_tracks = [
            {'index': 1, 'lang': 'eng', 'title': 'English'},
            {'index': 2, 'lang': 'hin', 'title': 'Hindi'}
        ]
        
        cmd = stream_proxy.build_ffmpeg_command(
            source_url="http://example.com/video.mkv",
            output_dir=Path("/tmp"),
            segment_duration=4,
            video_bitrate="3000k",
            audio_bitrate="128k",
            preset="fast",
            audio_tracks=audio_tracks
        )
        
        # Check for metadata flags
        self.assertIn("-metadata:s:a:0", cmd)
        self.assertIn("language=eng", cmd)
        self.assertIn("title=English", cmd)
        
        self.assertIn("-metadata:s:a:1", cmd)
        self.assertIn("language=hin", cmd)
        self.assertIn("title=Hindi", cmd)
        
        # Check var_stream_map
        var_stream_map_idx = cmd.index("-var_stream_map") + 1
        var_stream_map = cmd[var_stream_map_idx]
        
        self.assertIn("a:0,agroup:audio,language:eng", var_stream_map)
        self.assertIn("a:1,agroup:audio,language:hin", var_stream_map)

if __name__ == '__main__':
    unittest.main()
