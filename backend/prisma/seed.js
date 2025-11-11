const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123456', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bios.app' },
    update: {},
    create: {
      email: 'admin@bios.app',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      status: 'APPROVED',
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create sample pastors/creators
  const pastorPassword = await bcrypt.hash('password123', 12);

  const pastor1 = await prisma.user.upsert({
    where: { email: 'john.piper@bios.app' },
    update: {},
    create: {
      email: 'john.piper@bios.app',
      password: pastorPassword,
      firstName: 'John',
      lastName: 'Piper',
      role: 'CREATOR',
      status: 'APPROVED',
      bio: 'Pastor, author, and founder of desiringGod.org',
      denomination: 'Baptist',
      credentials: 'Doctor of Theology, University of Munich',
      church: 'Bethlehem Baptist Church',
    },
  });

  const pastor2 = await prisma.user.upsert({
    where: { email: 'tim.keller@bios.app' },
    update: {},
    create: {
      email: 'tim.keller@bios.app',
      password: pastorPassword,
      firstName: 'Tim',
      lastName: 'Keller',
      role: 'CREATOR',
      status: 'APPROVED',
      bio: 'Founding pastor of Redeemer Presbyterian Church, author',
      denomination: 'Presbyterian (PCA)',
      credentials: 'D.Min., Westminster Theological Seminary',
      church: 'Redeemer Presbyterian Church',
    },
  });

  const pastor3 = await prisma.user.upsert({
    where: { email: 'francis.chan@bios.app' },
    update: {},
    create: {
      email: 'francis.chan@bios.app',
      password: pastorPassword,
      firstName: 'Francis',
      lastName: 'Chan',
      role: 'CREATOR',
      status: 'APPROVED',
      bio: 'Pastor, teacher, and author of "Crazy Love"',
      denomination: 'Non-denominational',
      credentials: 'Master of Divinity',
      church: 'We Are Church',
    },
  });

  console.log('✅ Created sample pastors');

  // Create regular user
  const userPassword = await bcrypt.hash('user123456', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      password: userPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'USER',
      status: 'APPROVED',
    },
  });
  console.log('✅ Created regular user');

  // Create sample videos
  const sampleVideos = [
    {
      title: 'The Gospel of Grace',
      description: 'Understanding God\'s amazing grace and how it transforms our lives.',
      videoUrl: 'https://sample-videos.com/video1.mp4',
      thumbnailUrl: 'https://sample-videos.com/thumb1.jpg',
      duration: 1200,
      topics: ['grace', 'salvation', 'gospel'],
      scriptureRefs: ['Ephesians 2:8-9', 'Romans 3:23-24'],
      creatorId: pastor1.id,
      status: 'APPROVED',
      publishedAt: new Date(),
    },
    {
      title: 'Prayer: The Foundation of Faith',
      description: 'Why prayer is essential to our relationship with God and how to develop a consistent prayer life.',
      videoUrl: 'https://sample-videos.com/video2.mp4',
      thumbnailUrl: 'https://sample-videos.com/thumb2.jpg',
      duration: 900,
      topics: ['prayer', 'faith', 'spiritual-disciplines'],
      scriptureRefs: ['Matthew 6:9-13', '1 Thessalonians 5:17'],
      creatorId: pastor2.id,
      status: 'APPROVED',
      publishedAt: new Date(),
    },
    {
      title: 'Living Radically for Christ',
      description: 'What does it mean to truly surrender everything to Jesus and live with radical faith?',
      videoUrl: 'https://sample-videos.com/video3.mp4',
      thumbnailUrl: 'https://sample-videos.com/thumb3.jpg',
      duration: 1500,
      topics: ['discipleship', 'faith', 'surrender'],
      scriptureRefs: ['Luke 9:23', 'Matthew 16:24'],
      creatorId: pastor3.id,
      status: 'APPROVED',
      publishedAt: new Date(),
    },
    {
      title: 'The Character of God',
      description: 'Exploring the attributes and nature of God as revealed in Scripture.',
      videoUrl: 'https://sample-videos.com/video4.mp4',
      thumbnailUrl: 'https://sample-videos.com/thumb4.jpg',
      duration: 1800,
      topics: ['theology', 'god', 'attributes-of-god'],
      scriptureRefs: ['Exodus 34:6-7', 'Psalm 103:8'],
      creatorId: pastor1.id,
      status: 'APPROVED',
      publishedAt: new Date(),
    },
    {
      title: 'Hope in Suffering',
      description: 'Finding God\'s purpose and presence in the midst of trials and suffering.',
      videoUrl: 'https://sample-videos.com/video5.mp4',
      thumbnailUrl: 'https://sample-videos.com/thumb5.jpg',
      duration: 1100,
      topics: ['suffering', 'hope', 'perseverance'],
      scriptureRefs: ['Romans 5:3-5', 'James 1:2-4'],
      creatorId: pastor2.id,
      status: 'APPROVED',
      publishedAt: new Date(),
    },
  ];

  for (const videoData of sampleVideos) {
    await prisma.video.create({
      data: videoData,
    });
  }
  console.log('✅ Created sample videos');

  // Create scripture verses
  const scriptures = [
    {
      reference: 'John 3:16',
      text: 'For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.',
      version: 'ESV',
      book: 'John',
      chapter: 3,
      verseStart: 16,
      topics: ['love', 'salvation', 'gospel'],
    },
    {
      reference: 'Philippians 4:13',
      text: 'I can do all things through him who strengthens me.',
      version: 'ESV',
      book: 'Philippians',
      chapter: 4,
      verseStart: 13,
      topics: ['strength', 'faith', 'perseverance'],
    },
    {
      reference: 'Jeremiah 29:11',
      text: 'For I know the plans I have for you, declares the Lord, plans for welfare and not for evil, to give you a future and a hope.',
      version: 'ESV',
      book: 'Jeremiah',
      chapter: 29,
      verseStart: 11,
      topics: ['hope', 'trust', 'gods-plan'],
    },
    {
      reference: 'Romans 8:28',
      text: 'And we know that for those who love God all things work together for good, for those who are called according to his purpose.',
      version: 'ESV',
      book: 'Romans',
      chapter: 8,
      verseStart: 28,
      topics: ['providence', 'trust', 'hope'],
    },
    {
      reference: 'Ephesians 2:8-9',
      text: 'For by grace you have been saved through faith. And this is not your own doing; it is the gift of God, not a result of works, so that no one may boast.',
      version: 'ESV',
      book: 'Ephesians',
      chapter: 2,
      verseStart: 8,
      verseEnd: 9,
      topics: ['grace', 'salvation', 'faith'],
    },
    {
      reference: 'Psalm 23:1-3',
      text: 'The Lord is my shepherd; I shall not want. He makes me lie down in green pastures. He leads me beside still waters. He restores my soul.',
      version: 'ESV',
      book: 'Psalm',
      chapter: 23,
      verseStart: 1,
      verseEnd: 3,
      topics: ['comfort', 'provision', 'shepherd'],
    },
    {
      reference: 'Matthew 6:33',
      text: 'But seek first the kingdom of God and his righteousness, and all these things will be added to you.',
      version: 'ESV',
      book: 'Matthew',
      chapter: 6,
      verseStart: 33,
      topics: ['priorities', 'kingdom', 'trust'],
    },
  ];

  for (const scripture of scriptures) {
    await prisma.scripture.create({
      data: scripture,
    });
  }
  console.log('✅ Created scripture verses');

  // Create prayer prompts
  const prayerPrompts = [
    {
      title: 'Prayer of Thanksgiving',
      content: 'Take a moment to thank God for His faithfulness in your life. What specific blessings has He given you this week?',
      category: 'thanksgiving',
      topics: ['gratitude', 'thanksgiving'],
    },
    {
      title: 'Prayer for Wisdom',
      content: 'Ask God to grant you wisdom in the decisions you face. Pray for discernment to know His will and the courage to follow it.',
      category: 'petition',
      topics: ['wisdom', 'guidance', 'discernment'],
    },
    {
      title: 'Prayer of Confession',
      content: 'Reflect on areas where you\'ve fallen short of God\'s glory. Confess your sins and receive His forgiveness through Christ.',
      category: 'confession',
      topics: ['confession', 'repentance', 'forgiveness'],
    },
    {
      title: 'Prayer for Others',
      content: 'Pray for someone in your life who needs encouragement or is going through a difficult time. Lift them up to the Lord.',
      category: 'intercession',
      topics: ['intercession', 'love', 'community'],
    },
    {
      title: 'Prayer for Spiritual Growth',
      content: 'Ask God to help you grow in your faith. Pray for a deeper understanding of His Word and a closer walk with Him.',
      category: 'petition',
      topics: ['growth', 'sanctification', 'discipleship'],
    },
    {
      title: 'Prayer of Worship',
      content: 'Spend time simply worshiping God for who He is. Praise Him for His attributes - His love, power, holiness, and mercy.',
      category: 'worship',
      topics: ['worship', 'praise', 'adoration'],
    },
  ];

  for (const prompt of prayerPrompts) {
    await prisma.prayerPrompt.create({
      data: prompt,
    });
  }
  console.log('✅ Created prayer prompts');

  // Create topic keywords
  const topicKeywords = [
    {
      topic: 'grace',
      keywords: ['grace', 'mercy', 'forgiveness', 'unmerited favor', 'redemption'],
    },
    {
      topic: 'salvation',
      keywords: ['salvation', 'saved', 'eternal life', 'gospel', 'redemption', 'born again'],
    },
    {
      topic: 'prayer',
      keywords: ['prayer', 'pray', 'intercession', 'communion with god', 'supplication'],
    },
    {
      topic: 'faith',
      keywords: ['faith', 'trust', 'belief', 'confidence', 'reliance'],
    },
    {
      topic: 'worship',
      keywords: ['worship', 'praise', 'adoration', 'glorify', 'exalt'],
    },
    {
      topic: 'discipleship',
      keywords: ['discipleship', 'following jesus', 'obedience', 'sanctification', 'growth'],
    },
  ];

  for (const topicKeyword of topicKeywords) {
    await prisma.topicKeyword.create({
      data: topicKeyword,
    });
  }
  console.log('✅ Created topic keywords');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📝 Test credentials:');
  console.log('Admin: admin@bios.app / admin123456');
  console.log('Pastor: john.piper@bios.app / password123');
  console.log('User: user@example.com / user123456');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
