<?php
/**
 * Removes the plugin's three stored values (the widget key, the optional-credit choice and the engagement-counting choice).
 *
 * @package LaudviReviewShowcase
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $laudvi_rs_site ) {
		delete_blog_option( $laudvi_rs_site, 'laudvi_reviews_key' );
		delete_blog_option( $laudvi_rs_site, 'laudvi_reviews_show_credit' );
		delete_blog_option( $laudvi_rs_site, 'laudvi_reviews_count_engagement' );
	}
} else {
	delete_option( 'laudvi_reviews_key' );
	delete_option( 'laudvi_reviews_show_credit' );
	delete_option( 'laudvi_reviews_count_engagement' );
}
