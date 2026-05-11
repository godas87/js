class bazarAmpImageSize {

  constructor() {        
  }

  async getImageDimensions(imageUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
      img.src = imageUrl;
    });
  }
  // Example usage:
  async displayImageDimensions(imageUrl) {
    try {
      const dimensions = await getImageDimensions(imageUrl);
      console.log(`Width: ${dimensions.width}, Height: ${dimensions.height}`);
      const ampImg = document.getElementById('my-amp-img'); // Get your <amp-img> element.  Make sure it has an ID.
      if (ampImg) {
         ampImg.setAttribute('width', dimensions.width);
         ampImg.setAttribute('height', dimensions.height);
      }
  
    } catch (error) {
      console.error(error);
      // Handle the error, perhaps by displaying a placeholder image or message.
    }
  }

}