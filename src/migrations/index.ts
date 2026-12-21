import * as migration_20261221_153000_cafe_search from './20261221_153000_cafe_search';
import * as migration_20261220_162000_editorial from './20261220_162000_editorial';
import * as migration_20261220_161000_readers from './20261220_161000_readers';
import * as migration_20261220_160000_portfolio from './20261220_160000_portfolio';
import * as migration_20261030_183414_initial from './20261030_183414_initial';
import * as migration_20261111_190647_users_avatar_post_author from './20261111_190647_users_avatar_post_author';
import * as migration_20261111_193653_seo_geo_aeo from './20261111_193653_seo_geo_aeo';
import * as migration_20261113_065500_home_og_image from './20261113_065500_home_og_image';
import * as migration_20261113_111432_landings from './20261113_111432_landings';
import * as migration_20261113_114831_settings_ya_badge from './20261113_114831_settings_ya_badge';
import * as migration_20261113_120000_home_og_image_2 from './20261113_120000_home_og_image_2';
import * as migration_20261113_120814_schedule_publish from './20261113_120814_schedule_publish';
import * as migration_20261113_130000_landings_content from './20261113_130000_landings_content';
import * as migration_20261113_131000_services_geo_meta from './20261113_131000_services_geo_meta';
import * as migration_20261113_140000_seo_fill from './20261113_140000_seo_fill';
import * as migration_20261113_150000_blog_posts from './20261113_150000_blog_posts';
import * as migration_20261113_160000_schedule_posts from './20261113_160000_schedule_posts';
import * as migration_20261113_170000_pd_compliance from './20261113_170000_pd_compliance';
import * as migration_20261113_180000_settings_profile_links from './20261113_180000_settings_profile_links';
import * as migration_20261113_181000_blog_posts_dec from './20261113_181000_blog_posts_dec';
import * as migration_20261113_190000_users_admin_look from './20261113_190000_users_admin_look';
import * as migration_20261114_100000_pet_projects from './20261114_100000_pet_projects';
import * as migration_20261114_101000_faq_more from './20261114_101000_faq_more';
import * as migration_20261114_110000_blog_posts_20 from './20261114_110000_blog_posts_20';
import * as migration_20261114_120000_portfolio_texts from './20261114_120000_portfolio_texts';
import * as migration_20261114_130000_portfolio_media from './20261114_130000_portfolio_media';
import * as migration_20261114_140000_testimonials_project from './20261114_140000_testimonials_project';
import * as migration_20261114_150000_seo_meta_fix from './20261114_150000_seo_meta_fix';
import * as migration_20261114_160000_landings_more from './20261114_160000_landings_more';
import * as migration_20261114_161000_trust_and_meta from './20261114_161000_trust_and_meta';
import * as migration_20261115_100000_landings_industries from './20261115_100000_landings_industries';
import * as migration_20261115_110000_home_texts from './20261115_110000_home_texts';
import * as migration_20261115_120000_posts_list_columns from './20261115_120000_posts_list_columns';
import * as migration_20261115_130000_prospects from './20261115_130000_prospects';
import * as migration_20261115_140000_roles from './20261115_140000_roles';
import * as migration_20261115_150000_prospects_offer from './20261115_150000_prospects_offer';
import * as migration_20261115_160000_users_leads_columns from './20261115_160000_users_leads_columns';
import * as migration_20261115_170000_admin_pack from './20261115_170000_admin_pack';
import * as migration_20261117_120000_contracts from './20261117_120000_contracts';
import * as migration_20261127_120000_leads_pack from './20261127_120000_leads_pack';
import * as migration_20261127_130000_briefs from './20261127_130000_briefs';
import * as migration_20261127_140000_site_stats from './20261127_140000_site_stats';
import * as migration_20261127_220000_trust_texts from './20261127_220000_trust_texts';
import * as migration_20261213_140000_client_cases from './20261213_140000_client_cases';
import * as migration_20261213_170000_service_discount from './20261213_170000_service_discount';
import * as migration_20261214_140000_landing_offers from './20261214_140000_landing_offers';
import * as migration_20261214_180000_local_search from './20261214_180000_local_search';
import * as migration_20261215_180000_detailing_search from './20261215_180000_detailing_search';
import * as migration_20261215_210000_industry_copy from './20261215_210000_industry_copy';
import * as migration_20261220_100000_service_hero from './20261220_100000_service_hero';
import * as migration_20261220_101000_page_copy from './20261220_101000_page_copy';
import * as migration_20261220_102000_coffee from './20261220_102000_coffee';

export const migrations = [
  {
    up: migration_20261030_183414_initial.up,
    down: migration_20261030_183414_initial.down,
    name: '20261030_183414_initial',
  },
  {
    up: migration_20261111_190647_users_avatar_post_author.up,
    down: migration_20261111_190647_users_avatar_post_author.down,
    name: '20261111_190647_users_avatar_post_author',
  },
  {
    up: migration_20261111_193653_seo_geo_aeo.up,
    down: migration_20261111_193653_seo_geo_aeo.down,
    name: '20261111_193653_seo_geo_aeo',
  },
  {
    up: migration_20261113_065500_home_og_image.up,
    down: migration_20261113_065500_home_og_image.down,
    name: '20261113_065500_home_og_image',
  },
  {
    up: migration_20261113_111432_landings.up,
    down: migration_20261113_111432_landings.down,
    name: '20261113_111432_landings',
  },
  {
    up: migration_20261113_114831_settings_ya_badge.up,
    down: migration_20261113_114831_settings_ya_badge.down,
    name: '20261113_114831_settings_ya_badge',
  },
  {
    up: migration_20261113_120000_home_og_image_2.up,
    down: migration_20261113_120000_home_og_image_2.down,
    name: '20261113_120000_home_og_image_2',
  },
  {
    up: migration_20261113_120814_schedule_publish.up,
    down: migration_20261113_120814_schedule_publish.down,
    name: '20261113_120814_schedule_publish',
  },
  // На пустой БД схема услуг и связей кейсов нужна до первого payload.find().
  {
    up: migration_20261213_140000_client_cases.up,
    down: migration_20261213_140000_client_cases.down,
    name: '20261213_140000_client_cases',
  },
  {
    up: migration_20261114_140000_testimonials_project.up,
    down: migration_20261114_140000_testimonials_project.down,
    name: '20261114_140000_testimonials_project',
  },
  {
    up: migration_20261113_190000_users_admin_look.up,
    down: migration_20261113_190000_users_admin_look.down,
    name: '20261113_190000_users_admin_look',
  },
  {
    up: migration_20261115_130000_prospects.up,
    down: migration_20261115_130000_prospects.down,
    name: '20261115_130000_prospects',
  },
  {
    up: migration_20261115_140000_roles.up,
    down: migration_20261115_140000_roles.down,
    name: '20261115_140000_roles',
  },
  {
    up: migration_20261115_170000_admin_pack.up,
    down: migration_20261115_170000_admin_pack.down,
    name: '20261115_170000_admin_pack',
  },
  {
    up: migration_20261127_120000_leads_pack.up,
    down: migration_20261127_120000_leads_pack.down,
    name: '20261127_120000_leads_pack',
  },
  {
    up: migration_20261117_120000_contracts.up,
    down: migration_20261117_120000_contracts.down,
    name: '20261117_120000_contracts',
  },
  {
    up: migration_20261127_130000_briefs.up,
    down: migration_20261127_130000_briefs.down,
    name: '20261127_130000_briefs',
  },
  {
    up: migration_20261220_100000_service_hero.up,
    down: migration_20261220_100000_service_hero.down,
    name: '20261220_100000_service_hero',
  },
  {
    up: migration_20261113_130000_landings_content.up,
    down: migration_20261113_130000_landings_content.down,
    name: '20261113_130000_landings_content',
  },
  {
    up: migration_20261113_131000_services_geo_meta.up,
    down: migration_20261113_131000_services_geo_meta.down,
    name: '20261113_131000_services_geo_meta',
  },
  {
    up: migration_20261113_140000_seo_fill.up,
    down: migration_20261113_140000_seo_fill.down,
    name: '20261113_140000_seo_fill',
  },
  {
    up: migration_20261113_150000_blog_posts.up,
    down: migration_20261113_150000_blog_posts.down,
    name: '20261113_150000_blog_posts',
  },
  {
    up: migration_20261113_160000_schedule_posts.up,
    down: migration_20261113_160000_schedule_posts.down,
    name: '20261113_160000_schedule_posts',
  },
  {
    up: migration_20261113_170000_pd_compliance.up,
    down: migration_20261113_170000_pd_compliance.down,
    name: '20261113_170000_pd_compliance',
  },
  {
    up: migration_20261113_180000_settings_profile_links.up,
    down: migration_20261113_180000_settings_profile_links.down,
    name: '20261113_180000_settings_profile_links',
  },
  {
    up: migration_20261113_181000_blog_posts_dec.up,
    down: migration_20261113_181000_blog_posts_dec.down,
    name: '20261113_181000_blog_posts_dec',
  },
  {
    up: migration_20261114_100000_pet_projects.up,
    down: migration_20261114_100000_pet_projects.down,
    name: '20261114_100000_pet_projects',
  },
  {
    up: migration_20261114_101000_faq_more.up,
    down: migration_20261114_101000_faq_more.down,
    name: '20261114_101000_faq_more',
  },
  {
    up: migration_20261114_110000_blog_posts_20.up,
    down: migration_20261114_110000_blog_posts_20.down,
    name: '20261114_110000_blog_posts_20',
  },
  {
    up: migration_20261114_120000_portfolio_texts.up,
    down: migration_20261114_120000_portfolio_texts.down,
    name: '20261114_120000_portfolio_texts',
  },
  {
    up: migration_20261114_130000_portfolio_media.up,
    down: migration_20261114_130000_portfolio_media.down,
    name: '20261114_130000_portfolio_media',
  },
  {
    up: migration_20261114_150000_seo_meta_fix.up,
    down: migration_20261114_150000_seo_meta_fix.down,
    name: '20261114_150000_seo_meta_fix',
  },
  {
    up: migration_20261114_160000_landings_more.up,
    down: migration_20261114_160000_landings_more.down,
    name: '20261114_160000_landings_more',
  },
  {
    up: migration_20261114_161000_trust_and_meta.up,
    down: migration_20261114_161000_trust_and_meta.down,
    name: '20261114_161000_trust_and_meta',
  },
  {
    up: migration_20261115_100000_landings_industries.up,
    down: migration_20261115_100000_landings_industries.down,
    name: '20261115_100000_landings_industries',
  },
  {
    up: migration_20261115_110000_home_texts.up,
    down: migration_20261115_110000_home_texts.down,
    name: '20261115_110000_home_texts',
  },
  {
    up: migration_20261115_120000_posts_list_columns.up,
    down: migration_20261115_120000_posts_list_columns.down,
    name: '20261115_120000_posts_list_columns',
  },
  {
    up: migration_20261115_150000_prospects_offer.up,
    down: migration_20261115_150000_prospects_offer.down,
    name: '20261115_150000_prospects_offer',
  },
  {
    up: migration_20261115_160000_users_leads_columns.up,
    down: migration_20261115_160000_users_leads_columns.down,
    name: '20261115_160000_users_leads_columns',
  },
  {
    up: migration_20261127_140000_site_stats.up,
    down: migration_20261127_140000_site_stats.down,
    name: '20261127_140000_site_stats',
  },
  {
    up: migration_20261127_220000_trust_texts.up,
    down: migration_20261127_220000_trust_texts.down,
    name: '20261127_220000_trust_texts',
  },
  {
    up: migration_20261213_170000_service_discount.up,
    down: migration_20261213_170000_service_discount.down,
    name: '20261213_170000_service_discount',
  },
  {
    up: migration_20261214_140000_landing_offers.up,
    down: migration_20261214_140000_landing_offers.down,
    name: '20261214_140000_landing_offers',
  },
  {
    up: migration_20261214_180000_local_search.up,
    down: migration_20261214_180000_local_search.down,
    name: '20261214_180000_local_search',
  },
  {
    up: migration_20261215_180000_detailing_search.up,
    down: migration_20261215_180000_detailing_search.down,
    name: '20261215_180000_detailing_search',
  },
  {
    up: migration_20261215_210000_industry_copy.up,
    down: migration_20261215_210000_industry_copy.down,
    name: '20261215_210000_industry_copy',
  },
  {
    up: migration_20261220_101000_page_copy.up,
    down: migration_20261220_101000_page_copy.down,
    name: '20261220_101000_page_copy',
  },
  {
    up: migration_20261220_102000_coffee.up,
    down: migration_20261220_102000_coffee.down,
    name: '20261220_102000_coffee',
  },
  { up: migration_20261220_160000_portfolio.up, down: migration_20261220_160000_portfolio.down, name: '20261220_160000_portfolio' },
  { up: migration_20261220_161000_readers.up, down: migration_20261220_161000_readers.down, name: '20261220_161000_readers' },
  { up: migration_20261220_162000_editorial.up, down: migration_20261220_162000_editorial.down, name: '20261220_162000_editorial' },
  { up: migration_20261221_153000_cafe_search.up, down: migration_20261221_153000_cafe_search.down, name: '20261221_153000_cafe_search' },
];
