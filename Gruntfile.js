module.exports = function(grunt){
	'use strict';

	grunt.initConfig(
		{

			pkg:grunt.file.readJSON( 'package.json' ),

			// Setting folder templates.
			dirs: {
				js: 'assets/js/',
				css: 'assets/css',
				sass: 'assets/scss'
			},

			//sass
			sass:{
				options: {
					style: 'expanded'
				},
				dist:{
					files:{
						'<%= dirs.css %>/advanced-import-admin.css' : ['assets/scss/main.scss']
					}
				}
			},
			// css minify
			cssmin: {
				mainStyles: {
					files:{
						'<%= dirs.css %>/advanced-import-admin.min.css':'<%= dirs.css %>/advanced-import-admin.css',
					}
				},
			},
			//postcss
			postcss: {
				options: {
					map: true,
					processors: [
					require( 'autoprefixer' )( {overrideBrowserslist: ['last 5 version']} )
					]
				},
				dist: {
					src: '<%= dirs.css %>/advanced-import-admin.css'
				}
			},

			//watch
			watch: {
				css: {
					files: ['assets/scss/**/*.scss'],
					tasks: ['sass', 'postcss','cssmin']
				}
			},

			// Uglify JS.
			uglify: {
				target: {
					options: {
						mangle: true
					},
					files:{
						'<%= dirs.js %>/advanced-import-admin.min.js' : '<%= dirs.js %>/advanced-import-admin.js',
					}
				}
			},

			// Copy files to deploy.
			copy: {
				deploy: {
					src: [
					'**',
					'!.*',
					'!*.md',
					'!.*/**',
					'!Gruntfile.js',
					'!package.json',
					'!package-lock.json',
					'!node_modules/**',
					'!npm-debug.log',
					'!assets/scss/**',
					'!assets/css/**',
					'!assets/js/**',
					'assets/css/*.min.css',
					'assets/js/*.min.js',
					],
					dest: 'deploy/<%= pkg.name %>',
					expand: true,
					dot: true
				}
			},

		}
	);

	// load plugins

	// Load NPM tasks to be used here
	grunt.loadNpmTasks( 'grunt-contrib-copy' );
	grunt.loadNpmTasks( 'grunt-contrib-watch' );
	grunt.loadNpmTasks( 'grunt-contrib-sass' );
	grunt.loadNpmTasks( 'grunt-postcss' );
	grunt.loadNpmTasks( 'grunt-contrib-uglify-es' );
	grunt.loadNpmTasks( 'grunt-contrib-cssmin' );

	// Register tasks
	grunt.registerTask( 'default', [ 'sass', 'cssmin','postcss','uglify'] );
	grunt.registerTask( 'css', [ 'sass','cssmin' ] );
	grunt.registerTask( 'js', [ 'uglify' ] );
	grunt.registerTask( 'deploy', ['sass', 'uglify', 'copy:deploy' ] );
}
