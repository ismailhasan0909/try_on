# Quick Start Guide - Dress Selection & Virtual Try-On

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB Atlas account (connection URL in `.env`)
- Server running on port 3000

### 1. First Time Setup
```bash
# Seed the database with 23 sample dresses
node seed-dresses.js
# Output: ✅ Inserted 23 dresses successfully

# Start the server
npm start
# Server running on http://localhost:3000
```

### 2. Access the Application
1. **Sign Up**: http://localhost:3000/signup
2. **Login**: http://localhost:3000/login
3. **Dashboard**: http://localhost:3000/dashboard

## 🛍️ Using the Dress Selection System

### Browse the Gallery
1. Click "👗 Dress Gallery" on dashboard
2. Or navigate to: http://localhost:3000/gallery

### Filter & Search
- **By Category**: Select from dropdown (Casual, Party, Wedding, etc.)
- **By Color**: Click color chips to multi-select
- **By Size**: Click size chips (XS, S, M, L, XL, XXL)
- **By Price**: Drag slider ($0-$1500)
- **By Name**: Type in search box for real-time search
- **Featured**: Auto-displays top 8 featured dresses

### View Dress Details
1. Click "View" button on any dress card
2. See full product information:
   - Multiple product images
   - Complete specifications
   - Customer reviews
   - Available colors & sizes
   - Price & stock status

### Virtual Try-On
1. Click "Try-On" button on dress details
2. **Adjust the fit**:
   - **Position**: Use X/Y sliders to move dress
   - **Size**: Use Scale slider to fit
   - **Rotation**: Fine-tune angle
   - **Dress Options**: Select length & fit style

3. **Auto-Align** (quick fixes):
   - Click "Shoulders" for shoulder alignment
   - Click "Waist" for waist fit
   - Click "Length" for dress length

4. **Save or Download**:
   - Click "Download" to save image as PNG
   - Click "Save Try-On" to save to your profile

## 📊 Database Content

### Categories Available
| Category | Count | Price Range |
|----------|-------|------------|
| Casual | 3 | $35-$65 |
| Party | 3 | $85-$120 |
| Wedding | 3 | $550-$800 |
| Ethnic | 3 | $120-$250 |
| Formal | 3 | $105-$250 |
| Sports | 2 | $65-$75 |
| Beach | 3 | $55-$85 |
| Designer | 3 | $850-$1200 |

**Total**: 23 dresses | **Featured**: 11 | **In Stock**: 21

## 🎨 Sample Dresses to Try

### Best for Beginners
1. **Casual Summer Floral** - Great starting point, featured
2. **Everyday Striped Tee Dress** - Simple, versatile
3. **Tropical Print Beach Dress** - Colorful, fun

### Popular Featured Dresses
- Glamorous Sequin Evening ($120) ⭐⭐⭐⭐⭐
- Classic Bridal Gown ($800) ⭐⭐⭐⭐⭐
- Traditional Saree ($150) ⭐⭐⭐⭐

### Budget-Friendly
- Everyday Striped Tee Dress ($35)
- Lightweight Beach Cover-Up ($55)
- Athletic Performance Dress ($75)

## 🔍 API Endpoints Reference

### Get All Dresses
```
GET /api/dresses
Query params:
  - category: "Casual" | "Party" | "Wedding" | etc.
  - color: "Red" | "Blue" | etc.
  - size: "XS" | "S" | "M" | "L" | "XL" | "XXL"
  - style: "A-Line" | "Bodycon" | "Maxi" | etc.
  - priceMin: number (default 0)
  - priceMax: number (default 2000)
  - search: "dress name"
  - page: number (default 1)
  - limit: number (default 12)
```

### Get Featured Dresses
```
GET /api/dresses/featured
```

### Get Dress Details
```
GET /api/dresses/:id
```

### Try-On Execution
```
POST /api/dresses/:id/try-on
Body: {
  photoUrl: "string",
  userPhotoUrl: "string"
}
```

### Save Try-On Result
```
POST /api/dresses/:id/save-tryon
Headers: Authorization: Bearer {token}
Body: {
  photoUrl: "canvas image data",
  adjustments: { x, y, scale, rotation }
}
```

## 🛠️ Troubleshooting

### Server Won't Start
```bash
# Check if port 3000 is in use
lsof -i :3000
# Kill process if needed
kill -9 <PID>
```

### Database Connection Error
```bash
# Verify MongoDB Atlas connection in .env
MONGODB_URL=mongodb+srv://user:password@cluster.mongodb.net/justice
```

### Gallery Not Loading
1. Verify seed script ran successfully
2. Check MongoDB Atlas is accessible
3. Clear browser cache and reload

### Try-On Canvas Not Displaying
1. Check browser console for errors (F12)
2. Ensure authorization token is valid
3. Try different browser if persisting

## 📱 Responsive Design

### Desktop (1024px+)
- 4-column grid layout
- Sidebar filters
- Side-by-side try-on canvas + controls

### Tablet (768px-1023px)
- 2-3 column grid
- Collapsible filters
- Stacked try-on layout

### Mobile (<768px)
- Single column
- Full-width cards
- Collapsible sections
- Touch-optimized sliders

## 🚀 Performance Tips

### For Best Experience
1. **First Load**: May take 10-15s (MongoDB Atlas connection)
2. **Gallery**: Loads in 2-3s with all filters
3. **Try-On**: Real-time adjustment updates (<100ms)
4. **Download**: PNG export in <1s

### Optimize Loading
- Use featured section for quick browsing
- Filter by category first for faster results
- Use search for specific dresses
- Close unused browser tabs for more memory

## 🎓 Learning Resources

### Understanding the Architecture
1. See `DRESS_SYSTEM_IMPLEMENTATION.md` for full details
2. Check `services/VirtualTryOn.js` for try-on logic
3. Review `routes/dresses.js` for API structure

### Customization Points
- **Add more dresses**: Edit `seed-dresses.js` and re-run
- **Add new categories**: Update `models/Dress.js` category enum
- **Customize colors**: Modify `public/styles.css`
- **Add real images**: Replace placeholder image URLs

## 📞 Support

### Common Questions

**Q: Can I upload my own photo for try-on?**
A: Currently uses placeholder body. Real photo upload coming after AI integration.

**Q: How do I add more dresses?**
A: Add entries to `seed-dresses.js` array and re-run: `node seed-dresses.js`

**Q: Can I export try-on results?**
A: Yes! Click "Download" on virtual try-on page to save as PNG.

**Q: How is my data stored?**
A: All data stored securely in MongoDB Atlas. Try-ons saved to your profile.

---

**Happy Trying On! 👗✨**

For more details, see the full implementation guide: `DRESS_SYSTEM_IMPLEMENTATION.md`
