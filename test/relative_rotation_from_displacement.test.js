import {expect} from "chai";

import {relative_rotation_from_displacement, Transform } from  "@kshell/iiif-x3d-transforms";
import {Vector3} from "threejs-math";




describe("relative_rotation_from_displacement", function(){

    const testCases=[
        [new Vector3(0.0,2.0,-3.0)],
        [new Vector3(2.0,0.0,-3.0)],
        [new Vector3(-2.0,2.5,-3.0)],
        [new Vector3( 2.0,2.5,  3.0)],
     ];
    
    testCases.forEach(function(testcase){
        const [disp] = testcase;
        it(`disp : ${disp}`, function(){                    
            
            const direction = disp.clone().normalize();
            
            const x_axis = new Vector3(1,0,0);
            const y_axis = new Vector3(0,1,0);
            const z_axis = new Vector3(0,0,1);
            const rotation = relative_rotation_from_displacement(disp);

            const [camera_x_axis,camera_y_axis,camera_z_axis] =
                [x_axis,y_axis,z_axis].map( (v) =>
                    v.clone().applyQuaternion( rotation.quat) );
             
            function debug_print(debug){
                if (debug){
                    const camera_direction = camera_z_axis.clone().negate();
                    console.log(`direction ${direction} camera_direction ${camera_direction}`);
                }
            }(false);
                    
            // geometric tests
            // camera_z_axis is anti-parallel to unit_direction
            expect( 
                new Vector3().crossVectors(camera_z_axis, direction).length()
            ).almost.equal(0.0);
            
            expect(camera_z_axis.dot(direction)).to.almost.equal(-1.0);
            
            
            // camera_x_axis perpendicular to world y_axis
            expect( camera_x_axis.dot(y_axis)).to.almost.equal(0.0);
            
            // unless the direction is straight up or down (parallel
            // or antiparallel to y_axis)
            // want camera_y_axis to have a positive component along the y_axis
            if ( new Vector3().crossVectors(direction, y_axis).length() > 1.0-7){
                expect(y_axis.dot(camera_y_axis)).to.be.above(0.0);
            }
            
        });
    });
        
});