<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The elementor import functionality of the plugin.
 *
 * @package    Advanced_Import
 * @subpackage Advanced_Import/admin/Advanced_Import_AcmeIT
 * @author     Addons Press <addonspress.com>
 */
if ( ! class_exists( 'Advanced_Import_AcmeIT' ) ) {
	/**
	 * Advanced_Import_AcmeIT
	 */
	class Advanced_Import_AcmeIT {
		/**
		 * Main Advanced_Import_AcmeIT Instance
		 * Initialize the class and set its properties.
		 *
		 * @since    1.0.0
		 * @return object $instance Advanced_Import_AcmeIT Instance
		 */
		public static function instance() {

			// Store the instance locally to avoid private static replication.
			static $instance = null;

			// Only run these methods if they haven't been ran previously.
			if ( null === $instance ) {
				$instance = new self();
			}

			// Always return the instance.
			return $instance;
		}
		/**
		 * Run the class functionas related to AcmeIT products.
		 *
		 * @since    1.0.0
		 * @access   public
		 */
		public function run() {

			add_action( 'advanced_import_menu_and_options', array( $this, 'alter_options' ) );

		}
		public function alter_options(){
			$args       = array(
				'orderby'    => 'id',
				'hide_empty' => 0,
			);
			$categories = get_categories( $args );
			
		}

	}
}


/**
 * Begins execution of the plugin.
 *
 * Since everything within the plugin is registered via hooks,
 * then kicking off the plugin from this point in the file does
 * not affect the page life cycle.
 *
 * @since    1.0.0
 */
function advanced_import_acmeit() {
	return Advanced_Import_AcmeIT::instance();
}

advanced_import_acmeit()->run();
