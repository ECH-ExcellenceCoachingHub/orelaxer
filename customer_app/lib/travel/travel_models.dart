// The website's travel content, as GET {site}/api/app/travel serves it.
// The text is the website's own; the app only lays it out.

List<String> _strings(Object? v) => [for (final s in (v as List? ?? const [])) s as String];
List<T> _list<T>(Object? v, T Function(Map<String, dynamic>) f) => [for (final m in (v as List? ?? const [])) f(m as Map<String, dynamic>)];

class TravelImage {
  const TravelImage({required this.url, required this.thumb, required this.alt, this.caption, this.credit, this.width = 3, this.height = 2});

  /// Sized by the website for phones: [url] about 1080px wide, [thumb] 640px.
  final String url;
  final String thumb;
  final String alt;
  final String? caption;
  final String? credit;
  final int width;
  final int height;

  double get aspectRatio => height == 0 ? 1.5 : width / height;

  factory TravelImage.fromJson(Map<String, dynamic> j) => TravelImage(
    url: j['url'] as String,
    thumb: (j['thumb'] ?? j['url']) as String,
    alt: (j['alt'] ?? '') as String,
    caption: j['caption'] as String?,
    credit: j['credit'] as String?,
    width: (j['width'] as num?)?.toInt() ?? 3,
    height: (j['height'] as num?)?.toInt() ?? 2,
  );
}

class Attraction {
  const Attraction(this.name, this.text);
  final String name;
  final String text;
}

class Destination {
  const Destination({
    required this.slug,
    required this.name,
    required this.shortName,
    required this.region,
    required this.tagline,
    required this.summary,
    required this.intro,
    required this.whyVisit,
    required this.attractions,
    required this.activities,
    required this.bestTimeHeadline,
    required this.bestTimeText,
    required this.duration,
    required this.gettingThere,
    required this.experiences,
    required this.hero,
    required this.gallery,
  });

  final String slug, name, shortName, region, tagline, summary;
  final List<String> intro, whyVisit, activities, experiences;
  final List<Attraction> attractions;
  final String bestTimeHeadline, bestTimeText, duration, gettingThere;
  final TravelImage hero;
  final List<TravelImage> gallery;

  factory Destination.fromJson(Map<String, dynamic> j) {
    final best = (j['bestTime'] as Map<String, dynamic>?) ?? const {};
    return Destination(
      slug: j['slug'] as String,
      name: j['name'] as String,
      shortName: (j['shortName'] ?? j['name']) as String,
      region: (j['region'] ?? '') as String,
      tagline: (j['tagline'] ?? '') as String,
      summary: (j['summary'] ?? '') as String,
      intro: _strings(j['intro']),
      whyVisit: _strings(j['whyVisit']),
      attractions: _list(j['attractions'], (a) => Attraction(a['name'] as String, a['text'] as String)),
      activities: _strings(j['activities']),
      bestTimeHeadline: (best['headline'] ?? '') as String,
      bestTimeText: (best['text'] ?? '') as String,
      duration: (j['duration'] ?? '') as String,
      gettingThere: (j['gettingThere'] ?? '') as String,
      experiences: _strings(j['experiences']),
      hero: TravelImage.fromJson(j['hero'] as Map<String, dynamic>),
      gallery: _list(j['gallery'], TravelImage.fromJson),
    );
  }
}

class Experience {
  const Experience({
    required this.slug,
    required this.name,
    required this.category,
    required this.tagline,
    required this.summary,
    required this.description,
    required this.expect,
    required this.prepare,
    required this.duration,
    required this.where,
    required this.hero,
    required this.gallery,
    this.interest = '',
    this.note,
  });

  /// The planner interest this experience ticks, e.g. "Gorilla trekking".
  final String interest;
  final String slug, name, category, tagline, summary, duration;
  final List<String> description, expect, prepare, where;
  final String? note;
  final TravelImage hero;
  final List<TravelImage> gallery;

  factory Experience.fromJson(Map<String, dynamic> j) => Experience(
    slug: j['slug'] as String,
    name: j['name'] as String,
    category: (j['category'] ?? '') as String,
    tagline: (j['tagline'] ?? '') as String,
    summary: (j['summary'] ?? '') as String,
    description: _strings(j['description']),
    expect: _strings(j['expect']),
    prepare: _strings(j['prepare']),
    duration: (j['duration'] ?? '') as String,
    where: _strings(j['where']),
    note: j['note'] as String?,
    interest: (j['interest'] ?? '') as String,
    hero: TravelImage.fromJson(j['hero'] as Map<String, dynamic>),
    gallery: _list(j['gallery'], TravelImage.fromJson),
  );
}

class StayType {
  const StayType({
    required this.slug,
    required this.name,
    required this.summary,
    required this.suits,
    required this.destinations,
    required this.budgets,
    required this.maxGuests,
    required this.image,
  });

  final String slug, name, summary, suits;
  final List<String> destinations, budgets;
  final int maxGuests;
  final TravelImage image;

  factory StayType.fromJson(Map<String, dynamic> j) => StayType(
    slug: j['slug'] as String,
    name: j['name'] as String,
    summary: (j['summary'] ?? '') as String,
    suits: (j['suits'] ?? '') as String,
    destinations: _strings(j['destinations']),
    budgets: _strings(j['budgets']),
    maxGuests: (j['maxGuests'] as num?)?.toInt() ?? 20,
    image: TravelImage.fromJson(j['image'] as Map<String, dynamic>),
  );
}

/// One of the website's six services ("Our services"); [href] is its website page.
class TravelService {
  const TravelService({required this.slug, required this.name, required this.summary, required this.href, required this.icon, required this.image});

  final String slug, name, summary, href, icon;
  final TravelImage image;

  factory TravelService.fromJson(Map<String, dynamic> j) => TravelService(
    slug: j['slug'] as String,
    name: j['name'] as String,
    summary: (j['summary'] ?? '') as String,
    href: (j['href'] ?? '') as String,
    icon: (j['icon'] ?? '') as String,
    image: TravelImage.fromJson(j['image'] as Map<String, dynamic>),
  );
}

class TransportService {
  const TransportService({required this.slug, required this.name, required this.summary, required this.details, required this.image, this.icon = ''});

  final String slug, name, summary, icon;
  final List<String> details;
  final TravelImage image;

  factory TransportService.fromJson(Map<String, dynamic> j) => TransportService(
    slug: j['slug'] as String,
    name: j['name'] as String,
    summary: (j['summary'] ?? '') as String,
    details: _strings(j['details']),
    icon: (j['icon'] ?? '') as String,
    image: TravelImage.fromJson(j['image'] as Map<String, dynamic>),
  );
}

class Vehicle {
  const Vehicle({required this.name, required this.use, required this.image, this.service = ''});
  final String name, use;

  /// The transport service it is used for, e.g. "Chauffeur services".
  final String service;
  final TravelImage image;

  factory Vehicle.fromJson(Map<String, dynamic> j) => Vehicle(
    name: j['name'] as String,
    use: (j['use'] ?? '') as String,
    service: (j['service'] ?? '') as String,
    image: TravelImage.fromJson(j['image'] as Map<String, dynamic>),
  );
}

class ArticleSection {
  const ArticleSection(this.heading, this.paragraphs);
  final String? heading;
  final List<String> paragraphs;
}

class Article {
  const Article({
    required this.slug,
    required this.title,
    required this.dek,
    required this.readingMinutes,
    required this.category,
    required this.hero,
    required this.body,
  });

  final String slug, title, dek, category;
  final int readingMinutes;
  final TravelImage hero;
  final List<ArticleSection> body;

  factory Article.fromJson(Map<String, dynamic> j) => Article(
    slug: j['slug'] as String,
    title: j['title'] as String,
    dek: (j['dek'] ?? '') as String,
    readingMinutes: (j['readingMinutes'] as num?)?.toInt() ?? 1,
    category: (j['category'] ?? '') as String,
    hero: TravelImage.fromJson(j['hero'] as Map<String, dynamic>),
    body: _list(j['body'], (s) => ArticleSection(s['heading'] as String?, _strings(s['paragraphs']))),
  );
}

class TravelContent {
  const TravelContent({
    required this.siteUrl,
    required this.whatsappNumber,
    required this.email,
    required this.permitNote,
    required this.interests,
    required this.travelStyles,
    required this.arrangements,
    required this.budgets,
    required this.luggage,
    this.services = const [],
    required this.destinations,
    required this.experiences,
    required this.stays,
    required this.transport,
    required this.vehicles,
    required this.articles,
  });

  final String siteUrl, whatsappNumber, email, permitNote;
  final List<String> interests, travelStyles, arrangements, budgets, luggage;
  final List<TravelService> services;
  final List<Destination> destinations;
  final List<Experience> experiences;
  final List<StayType> stays;
  final List<TransportService> transport;
  final List<Vehicle> vehicles;
  final List<Article> articles;

  Destination? destination(String slug) => destinations.where((d) => d.slug == slug).firstOrNull;
  Experience? experience(String slug) => experiences.where((e) => e.slug == slug).firstOrNull;

  factory TravelContent.fromJson(Map<String, dynamic> j) => TravelContent(
    siteUrl: (j['siteUrl'] ?? '') as String,
    whatsappNumber: (j['whatsappNumber'] ?? '') as String,
    email: (j['email'] ?? '') as String,
    permitNote: (j['permitNote'] ?? '') as String,
    interests: _strings(j['interests']),
    travelStyles: _strings(j['travelStyles']),
    arrangements: _strings(j['arrangements']),
    budgets: _strings(j['budgets']),
    luggage: _strings(j['luggage']),
    services: _list(j['services'], TravelService.fromJson),
    destinations: _list(j['destinations'], Destination.fromJson),
    experiences: _list(j['experiences'], Experience.fromJson),
    stays: _list(j['stays'], StayType.fromJson),
    transport: _list(j['transport'], TransportService.fromJson),
    vehicles: _list(j['vehicles'], Vehicle.fromJson),
    articles: _list(j['articles'], Article.fromJson),
  );
}
