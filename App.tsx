import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert, Linking } from 'react-native';
import { useState } from 'react';

export default function App() {
  const [cart, setCart] = useState<{[key: string]: number}>({});
  const [crackPercentage, setCrackPercentage] = useState('5');
  const [showCart, setShowCart] = useState(false);
  const [showIncubator, setShowIncubator] = useState(false);
  const [showPredictionResults, setShowPredictionResults] = useState(false);
  const [predictionData, setPredictionData] = useState<any>(null);
  const [incubationData, setIncubationData] = useState({
    startDate: '',
    breed: '',
    totalEggs: 0,
    currentDay: 0,
    isActive: false
  });

  const products = [
    { id: 'djaj_beldi', name: 'Djaj Beldi (Free-Range)', price: 80, category: 'chickens', emoji: '🐔' },
    { id: 'djaj_romi', name: 'Djaj Romi (Broiler)', price: 45, category: 'chickens', emoji: '🐓' },
    { id: 'katakit_male', name: 'Katakit (Male Chicks)', price: 15, category: 'chickens', emoji: '🐣' },
    { id: 'katakit_female', name: 'Katakit (Female Chicks)', price: 20, category: 'chickens', emoji: '🐥' },
    { id: 'eggs_beldi', name: 'Beldi Eggs (dozen)', price: 25, category: 'eggs', emoji: '🥚' },
    { id: 'eggs_romi', name: 'Romi Eggs (dozen)', price: 18, category: 'eggs', emoji: '🥚' },
    { id: 'eggs_fertile', name: 'Fertile Eggs (dozen)', price: 35, category: 'eggs', emoji: '🥚' },
    { id: 'chicken_feed', name: 'Premium Chicken Feed (25kg)', price: 120, category: 'feed', emoji: '🌾' },
    { id: 'corn_feed', name: 'Corn Feed (25kg)', price: 85, category: 'feed', emoji: '🌽' },
    { id: 'vitamin_mix', name: 'Vitamin Mix', price: 40, category: 'feed', emoji: '💊' },
  ];

  const addToCart = (productId: string) => {
    setCart(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => ({
      ...prev,
      [productId]: Math.max((prev[productId] || 0) - 1, 0)
    }));
  };

  const calculateTotal = () => {
    let total = 0;
    let eggTotal = 0;
    let totalEggQuantity = 0;
    let totalChickens = 0;
    let eggBreakdown: {[key: string]: {quantity: number, price: number, name: string}} = {};
    
    Object.entries(cart).forEach(([productId, quantity]) => {
      const product = products.find(p => p.id === productId);
      if (product && quantity > 0) {
        const itemTotal = product.price * quantity;
        total += itemTotal;
        
        if (product.category === 'eggs') {
          eggTotal += itemTotal;
          const individualEggs = quantity * 12; // dozen to individual eggs
          totalEggQuantity += individualEggs;
          eggBreakdown[productId] = {
            quantity: individualEggs,
            price: product.price,
            name: product.name
          };
        }
        
        if (product.category === 'chickens') {
          totalChickens += quantity;
        }
      }
    });

    const crackPercent = parseFloat(crackPercentage) || 0;
    const crackedEggs = Math.round(totalEggQuantity * (crackPercent / 100));
    const crackLoss = eggTotal * (crackPercent / 100);
    const finalTotal = total + crackLoss;

    // More detailed crack predictions
    let riskLevel = 'منخفض - Low';
    let recommendations: string[] = [];
    let transportTips: string[] = [];

    if (crackPercent <= 2) {
      riskLevel = 'ممتاز - Excellent';
      recommendations = ['✅ Perfect handling conditions', '✅ ظروف مثالية للتعامل'];
      transportTips = ['Use professional egg crates', 'استخدم صناديق البيض المهنية'];
    } else if (crackPercent <= 5) {
      riskLevel = 'جيد جداً - Very Good';
      recommendations = ['✅ Good handling practices', '✅ ممارسات جيدة في التعامل'];
      transportTips = ['Maintain stable temperature', 'حافظ على درجة حرارة ثابتة'];
    } else if (crackPercent <= 8) {
      riskLevel = 'متوسط - Average';
      recommendations = ['⚠️ Review transport methods', '⚠️ راجع طرق النقل'];
      transportTips = ['Use cushioned containers', 'استخدم حاويات مبطنة', 'Avoid sudden movements', 'تجنب الحركات المفاجئة'];
    } else if (crackPercent <= 12) {
      riskLevel = 'عالي - High Risk';
      recommendations = ['🚨 Immediate improvement needed', '🚨 تحسين فوري مطلوب'];
      transportTips = ['Professional training required', 'تدريب مهني مطلوب', 'Review entire supply chain', 'مراجعة سلسلة التوريد كاملة'];
    } else {
      riskLevel = 'خطير جداً - Very High Risk';
      recommendations = ['� Emergency intervention required', '🔴 تدخل طارئ مطلوب'];
      transportTips = ['Complete process overhaul', 'إعادة هيكلة العملية بالكامل', 'Consider insurance coverage', 'النظر في تغطية تأمينية'];
    }

    // Calculate potential crack distribution
    let crackBreakdown: {[key: string]: {cracked: number, value: number, name: string}} = {};
    Object.entries(eggBreakdown).forEach(([productId, details]) => {
      const crackedForThisType = Math.round(details.quantity * (crackPercent / 100));
      const pricePerEgg = details.price / 12; // price per individual egg
      const lossValue = crackedForThisType * pricePerEgg;
      crackBreakdown[productId] = {
        cracked: crackedForThisType,
        value: lossValue,
        name: details.name
      };
    });

    const avgEggsPerChickenPerMonth = 20;
    const monthlyEggProduction = totalChickens * avgEggsPerChickenPerMonth;
    const monthlyEggValue = Math.floor(monthlyEggProduction / 12) * 20;
    const monthlyCrackedEggs = Math.round(monthlyEggProduction * (crackPercent / 100));
    const monthlyLoss = (monthlyCrackedEggs / 12) * 20;

    let summary = '🥚 DETAILED CRACK PREDICTION ANALYSIS\n';
    summary += 'تحليل مفصل لتنبؤ كسر البيض\n';
    summary += '═══════════════════════════════════\n\n';
    
    if (totalEggQuantity > 0) {
      summary += '📊 CRACK IMPACT FORECAST:\n';
      summary += `🥚 Total Eggs: ${totalEggQuantity} eggs (${Object.keys(eggBreakdown).length} types)\n`;
      summary += `💔 Expected Cracks: ${crackedEggs} eggs (${crackPercent}%)\n`;
      summary += `✅ Usable Eggs: ${totalEggQuantity - crackedEggs} eggs\n`;
      summary += `💰 Financial Loss: ${crackLoss.toFixed(2)}dh\n\n`;

      summary += '📋 CRACK BREAKDOWN BY TYPE:\n';
      Object.values(crackBreakdown).forEach((item) => {
        if (item.cracked > 0) {
          summary += `• ${item.name}: ${item.cracked} cracked eggs (${item.value.toFixed(2)}dh loss)\n`;
        }
      });

      summary += `\n⚠️ RISK LEVEL: ${riskLevel}\n\n`;

      summary += '💡 RECOMMENDATIONS:\n';
      recommendations.forEach(rec => summary += `${rec}\n`);
      summary += '\n🚛 TRANSPORT TIPS:\n';
      transportTips.forEach(tip => summary += `• ${tip}\n`);

      // Daily predictions
      const dailyCracks = Math.round(crackedEggs / 30); // assuming monthly purchase
      const weeklyCracks = Math.round(crackedEggs / 4);
      summary += `\n📅 TIME-BASED PREDICTIONS:\n`;
      summary += `Daily: ~${dailyCracks} cracked eggs\n`;
      summary += `Weekly: ~${weeklyCracks} cracked eggs\n`;
      summary += `Monthly: ~${crackedEggs} cracked eggs\n`;
    }

    if (totalChickens > 0) {
      summary += `\n🐔 PRODUCTION FORECAST:\n`;
      summary += `Chickens: ${totalChickens} birds\n`;
      summary += `Monthly Eggs: ${monthlyEggProduction} eggs\n`;
      summary += `Monthly Cracks: ${monthlyCrackedEggs} eggs\n`;
      summary += `Monthly Revenue: ${monthlyEggValue.toFixed(2)}dh\n`;
      summary += `Monthly Loss: ${monthlyLoss.toFixed(2)}dh\n`;
      summary += `Net Revenue: ${(monthlyEggValue - monthlyLoss).toFixed(2)}dh\n`;
    }

    // Add prevention strategies
    summary += `\n🛡️ PREVENTION STRATEGIES:\n`;
    summary += `• Regular staff training - تدريب الموظفين بانتظام\n`;
    summary += `• Quality control checks - فحوصات مراقبة الجودة\n`;
    summary += `• Temperature monitoring - مراقبة درجة الحرارة\n`;
    summary += `• Proper packaging materials - مواد تغليف مناسبة\n`;
    summary += `• Route optimization - تحسين المسارات\n`;

    // Store prediction data for display
    setPredictionData({
      totalEggQuantity,
      crackedEggs,
      crackPercent,
      crackLoss,
      riskLevel,
      recommendations,
      transportTips,
      crackBreakdown,
      dailyCracks: Math.round(crackedEggs / 30),
      weeklyCracks: Math.round(crackedEggs / 4),
      monthlyEggProduction,
      monthlyCrackedEggs,
      monthlyEggValue,
      monthlyLoss,
      totalChickens
    });
    
    setShowPredictionResults(true);

    // Also show the alert for now
    Alert.alert('🥚 CRACK PREDICTION ANALYSIS', summary, [
      { text: 'شكراً - OK', style: 'default' }
    ], { cancelable: true });
  };

  const getTotalItems = () => {
    return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  };

  const clearCart = () => {
    setCart({});
  };

  const sendToWhatsApp = () => {
    let total = 0;
    let orderDetails = '🐔 *Souk Djaj Order - طلب سوق الدجاج*\n\n';
    orderDetails += '📦 *Order Details:*\n';
    
    Object.entries(cart).forEach(([productId, quantity]) => {
      const product = products.find(p => p.id === productId);
      if (product && quantity > 0) {
        const itemTotal = product.price * quantity;
        total += itemTotal;
        orderDetails += `${product.emoji} ${product.name}: ${quantity} × ${product.price}dh = ${itemTotal.toFixed(2)}dh\n`;
      }
    });

    orderDetails += `\n💰 *Total: ${total.toFixed(2)}dh*\n\n`;
    
    const crackPercent = parseFloat(crackPercentage) || 0;
    if (crackPercent > 0) {
      orderDetails += `🥚 *Crack Protection: ${crackPercent}%*\n\n`;
    }
    
    orderDetails += '📍 Please confirm availability and delivery details.\n';
    orderDetails += 'شكراً لكم - Thank you!';

    const phoneNumber = '0661252184';
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(orderDetails)}`;
    
    Linking.openURL(whatsappUrl).catch(() => {
      Alert.alert('Error', 'Could not open WhatsApp. Please make sure WhatsApp is installed.');
    });
  };

  const chickenBreeds = [
    { id: 'leghorn', name: 'Leghorn', hatchRate: 88, emoji: '🐔' },
    { id: 'beldi', name: 'Djaj Beldi', hatchRate: 82, emoji: '🐓' },
    { id: 'romi', name: 'Djaj Romi', hatchRate: 85, emoji: '🐔' },
    { id: 'brahma', name: 'Brahma', hatchRate: 80, emoji: '🐓' },
    { id: 'sussex', name: 'Sussex', hatchRate: 86, emoji: '🐔' }
  ];

  const getIncubationDay = () => {
    if (!incubationData.startDate || !incubationData.isActive) return 0;
    const start = new Date(incubationData.startDate);
    const today = new Date();
    const diffTime = today.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, Math.min(21, diffDays));
  };

  const startIncubation = () => {
    if (!incubationData.breed || !incubationData.totalEggs || !incubationData.startDate) {
      Alert.alert('Error', 'Please fill in all fields to start incubation');
      return;
    }
    
    setIncubationData(prev => ({
      ...prev,
      isActive: true,
      currentDay: 1
    }));
    
    Alert.alert('Incubation Started!', 
      `🥚 Started incubating ${incubationData.totalEggs} ${incubationData.breed} eggs\n` +
      `📅 Start Date: ${incubationData.startDate}\n` +
      `🐣 Expected hatch: ${new Date(new Date(incubationData.startDate).getTime() + 21 * 24 * 60 * 60 * 1000).toLocaleDateString()}`
    );
  };

  const resetIncubation = () => {
    setIncubationData({
      startDate: '',
      breed: '',
      totalEggs: 0,
      currentDay: 0,
      isActive: false
    });
  };

  const chickens = products.filter(p => p.category === 'chickens');
  const eggs = products.filter(p => p.category === 'eggs');
  const feed = products.filter(p => p.category === 'feed');

  return (
    <ScrollView style={styles.container}>
      <StatusBar style="auto" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🐔 Souk Djaj - سوق الدجاج</Text>
        <Text style={styles.subtitle}>Moroccan Chicken Marketplace</Text>
      </View>

      {/* Cart Button */}
      <View style={styles.cartHeader}>
        <TouchableOpacity 
          style={styles.cartButton} 
          onPress={() => setShowCart(!showCart)}
        >
          <Text style={styles.cartButtonText}>
            🛒 السلة Cart ({getTotalItems()}) {showCart ? '▼' : '▶'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Cart Display */}
      {showCart && getTotalItems() > 0 && (
        <View style={styles.cartContainer}>
          <Text style={styles.sectionTitle}>Your Cart</Text>
          {Object.entries(cart).map(([productId, quantity]) => {
            const product = products.find(p => p.id === productId);
            if (!product || quantity === 0) return null;
            
            return (
              <View key={productId} style={styles.cartItem}>
                <Text style={styles.cartItemEmoji}>{product.emoji}</Text>
                <View style={styles.cartItemDetails}>
                  <Text style={styles.cartItemName}>{product.name}</Text>
                  <Text style={styles.cartItemPrice}>
                    {product.price}dh × {quantity} = {(product.price * quantity).toFixed(2)}dh
                  </Text>
                </View>
                <View style={styles.cartItemActions}>
                  <TouchableOpacity 
                    style={styles.cartActionButton} 
                    onPress={() => removeFromCart(product.id)}
                  >
                    <Text style={styles.cartActionButtonText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.cartQuantity}>{quantity}</Text>
                  <TouchableOpacity 
                    style={styles.cartActionButton} 
                    onPress={() => addToCart(product.id)}
                  >
                    <Text style={styles.cartActionButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
          <View style={styles.cartTotal}>
            <Text style={styles.cartTotalText}>
              Total Items: {getTotalItems()}
            </Text>
            <View style={styles.cartButtons}>
              <TouchableOpacity style={styles.whatsappButton} onPress={sendToWhatsApp}>
                <Text style={styles.whatsappButtonText}>📱 Send to WhatsApp</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.clearCartButton} onPress={clearCart}>
                <Text style={styles.clearCartButtonText}>Clear Cart</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {showCart && getTotalItems() === 0 && (
        <View style={styles.emptyCart}>
          <Text style={styles.emptyCartText}>Your cart is empty</Text>
          <Text>Add some products to get started!</Text>
        </View>
      )}

      {/* Chickens Section */}
      <View style={styles.categoryContainer}>
        <Text style={styles.sectionTitle}>🐔 Djaj & Katakit - الدجاج والكتاكيت</Text>
        {chickens.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <View style={styles.productInfo}>
              <Text style={styles.productEmoji}>{product.emoji}</Text>
              <View style={styles.productDetails}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>{product.price}dh</Text>
              </View>
            </View>
            <View style={styles.productActions}>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => removeFromCart(product.id)}
              >
                <Text style={styles.actionButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantity}>{cart[product.id] || 0}</Text>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => addToCart(product.id)}
              >
                <Text style={styles.actionButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      {/* Eggs Section */}
      <View style={styles.categoryContainer}>
        <Text style={styles.sectionTitle}>🥚 Eggs - البيض</Text>
        {eggs.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <View style={styles.productInfo}>
              <Text style={styles.productEmoji}>{product.emoji}</Text>
              <View style={styles.productDetails}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>{product.price}dh</Text>
              </View>
            </View>
            <View style={styles.productActions}>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => removeFromCart(product.id)}
              >
                <Text style={styles.actionButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantity}>{cart[product.id] || 0}</Text>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => addToCart(product.id)}
              >
                <Text style={styles.actionButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      {/* Feed Section */}
      <View style={styles.categoryContainer}>
        <Text style={styles.sectionTitle}>🌾 Feed & Supplements - العلف والمكملات</Text>
        {feed.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <View style={styles.productInfo}>
              <Text style={styles.productEmoji}>{product.emoji}</Text>
              <View style={styles.productDetails}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>{product.price}dh</Text>
              </View>
            </View>
            <View style={styles.productActions}>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => removeFromCart(product.id)}
              >
                <Text style={styles.actionButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantity}>{cart[product.id] || 0}</Text>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => addToCart(product.id)}
              >
                <Text style={styles.actionButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      {/* Crack Prediction Calculator */}
      {/* <View style={styles.settingsContainer}>
        <Text style={styles.sectionTitle}>🥚 Crack Prediction Calculator - حاسبة تنبؤ الكسر</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Expected Egg Crack Percentage During Transport:</Text>
          <TextInput
            style={styles.input}
            value={crackPercentage}
            onChangeText={setCrackPercentage}
            placeholder="5"
            keyboardType="numeric"
            placeholderTextColor="#666"
          />
          <Text style={styles.helpText}>
            (Percentage of eggs that might crack during transport and storage. Typical range: 2-8%)
          </Text>
          
          <TouchableOpacity style={styles.predictButton} onPress={calculateTotal}>
            <Text style={styles.predictButtonText}>
              🔮 Predict Crack Impact - توقع تأثير الكسر
            </Text>
          </TouchableOpacity>
        </View>
      </View> */}

      {/* Prediction Results Display */}
      {showPredictionResults && predictionData && (
        <View style={styles.predictionResultsContainer}>
          <View style={styles.predictionHeader}>
            <Text style={styles.predictionTitle}>🥚 Crack Prediction Analysis</Text>
            <Text style={styles.predictionSubtitle}>تحليل مفصل لتنبؤ كسر البيض</Text>
            <TouchableOpacity 
              style={styles.closePredictionButton}
              onPress={() => setShowPredictionResults(false)}
            >
              <Text style={styles.closePredictionText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.predictionProgress}>
            <Text style={styles.progressTitle}>Crack Impact Forecast</Text>
            <Text style={styles.progressDate}>
              Analysis completed • {new Date().toLocaleDateString()}
            </Text>
            
            <View style={styles.riskMeterContainer}>
              <View style={[
                styles.riskMeter, 
                {
                  backgroundColor: predictionData.crackPercent <= 2 ? '#32CD32' :
                                 predictionData.crackPercent <= 5 ? '#90EE90' :
                                 predictionData.crackPercent <= 8 ? '#FFD700' :
                                 predictionData.crackPercent <= 12 ? '#FF8C00' : '#DC143C',
                  width: `${Math.min(predictionData.crackPercent * 8, 100)}%`
                }
              ]} />
            </View>
            <Text style={styles.riskLevelText}>
              {predictionData.riskLevel}
            </Text>
          </View>

          <View style={styles.predictionStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{predictionData.totalEggQuantity}</Text>
              <Text style={styles.statLabel}>Total Eggs</Text>
              <Text style={styles.statLabel}>إجمالي البيض</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, {color: '#DC143C'}]}>{predictionData.crackedEggs}</Text>
              <Text style={styles.statLabel}>Expected Cracks</Text>
              <Text style={styles.statLabel}>البيض المتوقع كسره</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, {color: '#32CD32'}]}>{predictionData.totalEggQuantity - predictionData.crackedEggs}</Text>
              <Text style={styles.statLabel}>Usable Eggs</Text>
              <Text style={styles.statLabel}>البيض الصالح</Text>
            </View>
          </View>

          <View style={styles.financialImpact}>
            <Text style={styles.sectionTitle}>💰 Financial Impact - التأثير المالي</Text>
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Crack Loss:</Text>
              <Text style={styles.financialValue}>{predictionData.crackLoss.toFixed(2)}dh</Text>
            </View>
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Risk Level:</Text>
              <Text style={[styles.financialValue, {
                color: predictionData.crackPercent <= 5 ? '#32CD32' : 
                       predictionData.crackPercent <= 8 ? '#FF8C00' : '#DC143C'
              }]}>{predictionData.crackPercent}%</Text>
            </View>
          </View>

          <View style={styles.timeBasedPredictions}>
            <Text style={styles.sectionTitle}>📅 Time-Based Predictions</Text>
            <View style={styles.timeRow}>
              <Text style={styles.timeLabel}>Daily:</Text>
              <Text style={styles.timeValue}>~{predictionData.dailyCracks} cracked eggs</Text>
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.timeLabel}>Weekly:</Text>
              <Text style={styles.timeValue}>~{predictionData.weeklyCracks} cracked eggs</Text>
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.timeLabel}>Monthly:</Text>
              <Text style={styles.timeValue}>~{predictionData.crackedEggs} cracked eggs</Text>
            </View>
          </View>

          <View style={styles.recommendations}>
            <Text style={styles.sectionTitle}>💡 Recommendations - التوصيات</Text>
            {predictionData.recommendations.map((rec: string, index: number) => (
              <Text key={index} style={styles.recommendationItem}>{rec}</Text>
            ))}
          </View>

          <View style={styles.transportTips}>
            <Text style={styles.sectionTitle}>🚛 Transport Tips - نصائح النقل</Text>
            {predictionData.transportTips.map((tip: string, index: number) => (
              <Text key={index} style={styles.tipItem}>• {tip}</Text>
            ))}
          </View>
        </View>
      )}

      {/* Egg Incubation Tracker */}
      <View style={styles.settingsContainer}>
        <TouchableOpacity 
          style={styles.incubatorHeader}
          onPress={() => setShowIncubator(!showIncubator)}
        >
          <Text style={styles.sectionTitle}>
            🥚 Incubation Tracker - متابع حضانة البيض {showIncubator ? '▼' : '▶'}
          </Text>
        </TouchableOpacity>

        {showIncubator && (
          <View style={styles.incubatorContainer}>
            {!incubationData.isActive ? (
              <View style={styles.incubatorSetup}>
                <Text style={styles.incubatorSubtitle}>Start New Incubation - بدء حضانة جديدة</Text>
                <Text style={styles.incubatorDescription}>
                  Track your 21-day chicken egg incubation journey
                </Text>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Start Date - تاريخ البداية:</Text>
                  <TextInput
                    style={styles.input}
                    value={incubationData.startDate}
                    onChangeText={(text) => setIncubationData(prev => ({...prev, startDate: text}))}
                    placeholder="YYYY-MM-DD (e.g., 2026-01-13)"
                    placeholderTextColor="#666"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Select Breed - اختر السلالة:</Text>
                  <View style={styles.breedContainer}>
                    {chickenBreeds.map((breed) => (
                      <TouchableOpacity
                        key={breed.id}
                        style={[
                          styles.breedOption,
                          incubationData.breed === breed.id && styles.breedOptionSelected
                        ]}
                        onPress={() => setIncubationData(prev => ({...prev, breed: breed.id}))}
                      >
                        <Text style={styles.breedEmoji}>{breed.emoji}</Text>
                        <Text style={styles.breedName}>{breed.name}</Text>
                        <Text style={styles.breedRate}>({breed.hatchRate}% hatch rate)</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Number of Eggs - عدد البيض:</Text>
                  <TextInput
                    style={styles.input}
                    value={incubationData.totalEggs.toString()}
                    onChangeText={(text) => setIncubationData(prev => ({...prev, totalEggs: parseInt(text) || 0}))}
                    placeholder="20"
                    keyboardType="numeric"
                    placeholderTextColor="#666"
                  />
                </View>

                <TouchableOpacity style={styles.startIncubationButton} onPress={startIncubation}>
                  <Text style={styles.startIncubationButtonText}>
                    🐣 Start Incubation - بدء الحضانة
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.activeIncubation}>
                <View style={styles.incubationProgress}>
                  <Text style={styles.progressTitle}>Incubation Progress - تقدم الحضانة</Text>
                  <Text style={styles.progressDate}>
                    Day {getIncubationDay()} of 21 • Started {incubationData.startDate}
                  </Text>
                  
                  <View style={styles.progressBarContainer}>
                    <View style={[styles.progressBar, {width: `${(getIncubationDay() / 21) * 100}%`}]} />
                  </View>
                  <Text style={styles.progressPercentage}>
                    {Math.round((getIncubationDay() / 21) * 100)}%
                  </Text>
                </View>

                <View style={styles.incubationStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{incubationData.totalEggs}</Text>
                    <Text style={styles.statLabel}>Total Eggs</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>
                      {Math.round(incubationData.totalEggs * 
                        (chickenBreeds.find(b => b.id === incubationData.breed)?.hatchRate || 85) / 100)}
                    </Text>
                    <Text style={styles.statLabel}>Expected Chicks</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>
                      {new Date(new Date(incubationData.startDate).getTime() + 21 * 24 * 60 * 60 * 1000).getDate()}
                    </Text>
                    <Text style={styles.statLabel}>Hatch Date</Text>
                  </View>
                </View>

                <TouchableOpacity style={styles.resetButton} onPress={resetIncubation}>
                  <Text style={styles.resetButtonText}>Reset Incubation</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Order Buttons */}
      {getTotalItems() > 0 && (
        <View style={styles.checkoutContainer}>
          <TouchableOpacity style={styles.whatsappOrderButton} onPress={sendToWhatsApp}>
            <Text style={styles.whatsappOrderButtonText}>
              📱 Order via WhatsApp - طلب عبر واتساب
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.checkoutButton} onPress={calculateTotal}>
            <Text style={styles.checkoutButtonText}>
              💰 Complete Order Analysis - تحليل الطلب الكامل
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Info Section */}
      <View style={styles.infoContainer}>
        <Text style={styles.sectionTitle}>About Our Souk - عن سوقنا</Text>
        <Text style={styles.infoText}>
          مرحباً بكم في سوق الدجاج المغربي! Welcome to our Moroccan chicken marketplace! 
          We offer authentic djaj beldi, djaj romi, katakit, and fresh eggs. 
          Our egg production calculator helps you estimate monthly egg output from your chickens.
        </Text>
        <Text style={styles.contactText}>
          📞 للطلبات والاستفسارات: 0661252184{'\n'}
          📞 For orders and inquiries: 0661252184{'\n'}
          🕒 متوفرون يومياً 8ص-8م - Available daily 8AM-8PM
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8DC',
  },
  header: {
    backgroundColor: '#D2691E',
    padding: 20,
    paddingTop: 50,
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFF8DC',
    textAlign: 'center',
  },
  cartHeader: {
    alignItems: 'center',
    margin: 16,
  },
  cartButton: {
    backgroundColor: '#D2691E',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#8B4513',
  },
  cartButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  categoryContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8B4513',
    marginBottom: 12,
    textAlign: 'center',
  },
  productCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FDF5E6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#DEB887',
  },
  productInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  productEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  productDetails: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    color: '#D2691E',
    fontWeight: 'bold',
  },
  productActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#CD853F',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#8B4513',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantity: {
    fontSize: 16,
    fontWeight: 'bold',
    minWidth: 30,
    textAlign: 'center',
  },
  settingsContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B4513',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DEB887',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  helpText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  predictButton: {
    backgroundColor: '#FF8C00',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 2,
    borderColor: '#FF6347',
  },
  predictButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkoutContainer: {
    marginHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  checkoutButton: {
    backgroundColor: '#B22222',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#8B0000',
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  whatsappOrderButton: {
    backgroundColor: '#25D366',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1DA851',
  },
  whatsappOrderButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoContainer: {
    marginHorizontal: 16,
    marginBottom: 40,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 12,
  },
  contactText: {
    fontSize: 12,
    color: '#8B4513',
    textAlign: 'center',
    lineHeight: 16,
  },
  cartContainer: {
    backgroundColor: '#FFF8DC',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D2691E',
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  cartItemEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  cartItemDetails: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  cartItemPrice: {
    fontSize: 12,
    color: '#666',
  },
  cartItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartActionButton: {
    backgroundColor: '#CD853F',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#8B4513',
  },
  cartActionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cartQuantity: {
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 20,
    textAlign: 'center',
  },
  cartTotal: {
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: '#D2691E',
    marginTop: 8,
    gap: 8,
  },
  cartTotalText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#D2691E',
  },
  cartButtons: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  whatsappButton: {
    backgroundColor: '#25D366',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#1DA851',
    flex: 1,
  },
  whatsappButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  clearCartButton: {
    backgroundColor: '#B22222',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#8B0000',
    flex: 1,
  },
  clearCartButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyCart: {
    backgroundColor: '#f8f9fa',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyCartText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#666',
  },
  // Incubation Tracker Styles
  incubatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  incubatorContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  incubatorSetup: {
    gap: 16,
  },
  incubatorSubtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8B4513',
    textAlign: 'center',
  },
  incubatorDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  breedContainer: {
    gap: 8,
  },
  breedOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DEB887',
    gap: 12,
  },
  breedOptionSelected: {
    borderColor: '#FF8C00',
    backgroundColor: '#FFF8DC',
  },
  breedEmoji: {
    fontSize: 24,
  },
  breedName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B4513',
    flex: 1,
  },
  breedRate: {
    fontSize: 12,
    color: '#666',
  },
  startIncubationButton: {
    backgroundColor: '#32CD32',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#228B22',
  },
  startIncubationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  activeIncubation: {
    gap: 20,
  },
  incubationProgress: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  progressDate: {
    fontSize: 14,
    color: '#666',
  },
  progressBarContainer: {
    width: '100%',
    height: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#32CD32',
    borderRadius: 6,
  },
  progressPercentage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#32CD32',
  },
  incubationStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  resetButton: {
    backgroundColor: '#DC143C',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B22222',
    alignSelf: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Prediction Results Styles
  predictionResultsContainer: {
    backgroundColor: '#f8f9fa',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#FF8C00',
  },
  predictionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  predictionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8B4513',
    flex: 1,
  },
  predictionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  closePredictionButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#DC143C',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closePredictionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  predictionProgress: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  riskMeterContainer: {
    width: '100%',
    height: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  riskMeter: {
    height: '100%',
    borderRadius: 6,
  },
  riskLevelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B4513',
    textAlign: 'center',
  },
  predictionStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  financialImpact: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  financialLabel: {
    fontSize: 14,
    color: '#666',
  },
  financialValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  timeBasedPredictions: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  timeLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  timeValue: {
    fontSize: 14,
    color: '#8B4513',
  },
  recommendations: {
    backgroundColor: '#E6F3FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  recommendationItem: {
    fontSize: 14,
    color: '#4169E1',
    marginVertical: 2,
  },
  transportTips: {
    backgroundColor: '#FFF8DC',
    padding: 16,
    borderRadius: 12,
  },
  tipItem: {
    fontSize: 14,
    color: '#8B4513',
    marginVertical: 2,
  },
});
